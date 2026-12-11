use std::time::{Duration, SystemTime, UNIX_EPOCH};

use axum::{
    body::Body,
    extract::{Path, State},
    http::{HeaderValue, Method, Response, StatusCode},
    routing::{get, post},
    Json, Router,
};

// Timing constants
const METRICS_UPDATE_INTERVAL_SECS: u64 = 600; // 10 minutes - how often to update Prometheus metrics
const SUBSCRIBE_TIMEOUT_SECS: u64 = 90; // 1.5 minutes - max wait time for subscribe connections
const HEARTBEAT_TTL_SECS: u64 = 86400; // 24 hours - how long heartbeats are stored in Redis
const LAST_SEEN_MAX_BIDS: usize = 100;

use axum_auth::AuthBearer;
use prometheus::{Encoder, Gauge, GaugeVec, Opts, Registry, TextEncoder};
use serde_json::{json, to_string, Value};
use tokio::{net::TcpListener, time};

use redis::{aio::MultiplexedConnection, AsyncCommands, ConnectionLike};

use tokio_stream::StreamExt;
use tokio_util::{sync::CancellationToken, task::TaskTracker};

mod county;

mod types;

mod utils;
use county::resolve_county;
use tower_http::cors::CorsLayer;
use types::{AppError, AppState, BoardAction, Message};
use utils::{
    bool_label, county_label, graceful_shutdown, is_mobile_user_agent, setup_redis,
    BOOL_LABEL_VALUES, COUNTY_LABEL_VALUES,
};
use uuid::Uuid;

use crate::types::Guard;

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::Arc;

#[derive(Serialize, Deserialize)]
pub struct HeartbeatAck {
    pub time: u64,
}

#[derive(Clone)]
pub struct Metrics {
    pub registry: Registry,
    pub active_boards: Gauge,
    pub active_direct_boards: Gauge,
    /// Skal ta over for de to over: samme telling, men splittet på is_mobile og
    /// is_direct_link. De gamle beholdes til dashboards blir endret.
    pub sessions: GaugeVec,
}

#[derive(Serialize, Deserialize)]
struct HeartbeatPayload {
    bid: String,
    tid: Uuid,
    browser: String,
    screen_width: u32,
    screen_height: u32,
    app: Option<String>,
    is_direct_link: Option<bool>,
    county: Option<String>,
}

#[derive(Serialize, Deserialize)]
pub struct ActiveInfo {
    pub bid: String,
    pub tid: Uuid,
    pub is_mobile: bool,
    pub screen_width: u32,
    pub screen_height: u32,
    pub app: Option<String>,
    pub is_direct_link: Option<bool>,
    pub county: Option<String>,
    pub last_seen: Option<u64>,
}

#[tokio::main]
async fn main() {
    let host = std::env::var("HOST").unwrap_or("0.0.0.0".to_string());

    let port = std::env::var("PORT").unwrap_or("3000".to_string());
    let key = std::env::var("BACKEND_API_KEY").expect("Expected to find api key");

    // Setup Prometheus metrics
    let registry = Registry::new();
    let active_boards_gauge = Gauge::new(
        "tavla_active_sessions_current",
        "Number of currently active tavla sessions/tabs with heartbeats",
    )
    .expect("Failed to create active_sessions metric");

    registry
        .register(Box::new(active_boards_gauge.clone()))
        .expect("Failed to register metrics");

    let active_direct_boards_gauge = Gauge::new(
        "tavla_active_direct_sessions_current",
        "Number of currently active tavla sessions/tabs that are direct-link boards (NSR id in URL, no board doc)",
    )
    .expect("Failed to create active_direct_sessions metric");

    registry
        .register(Box::new(active_direct_boards_gauge.clone()))
        .expect("Failed to register direct metrics");

    let sessions_gauge = GaugeVec::new(
        Opts::new(
            "tavla_sessions_current",
            "Number of currently active tavla sessions/tabs with heartbeats, by is_mobile, is_direct_link and county",
        ),
        &["is_mobile", "is_direct_link", "county"],
    )
    .expect("Failed to create sessions metric");

    registry
        .register(Box::new(sessions_gauge.clone()))
        .expect("Failed to register sessions metric");

    // GaugeVec has no child series until with_label_values is called, seeds all label combinations so the metric is never silently absent from /metrics.
    for mobile_label in BOOL_LABEL_VALUES {
        for direct_label in BOOL_LABEL_VALUES {
            for county_lbl in COUNTY_LABEL_VALUES {
                sessions_gauge
                    .with_label_values(&[mobile_label, direct_label, county_lbl])
                    .set(0.0);
            }
        }
    }

    let metrics = Arc::new(Metrics {
        registry,
        active_boards: active_boards_gauge,
        active_direct_boards: active_direct_boards_gauge,
        sessions: sessions_gauge,
    });

    let listener = TcpListener::bind(format!("{}:{}", host, port))
        .await
        .expect("Failed to bind to address");

    let (master, replicas) = setup_redis().await;

    let runtime_status = CancellationToken::new();
    let task_tracker = TaskTracker::new();

    // Start background task to update metrics regularly
    let metrics_updater = metrics.clone();
    let redis_for_metrics = replicas.clone();
    task_tracker.spawn(async move {
        let mut interval = tokio::time::interval(Duration::from_secs(METRICS_UPDATE_INTERVAL_SECS));
        loop {
            interval.tick().await;

            if let Ok(mut connection) = redis_for_metrics.get_multiplexed_async_connection().await {
                match redis::cmd("KEYS")
                    .arg("heartbeat:*")
                    .query_async(&mut connection)
                    .await
                {
                    Ok(keys) => {
                        let keys: Vec<String> = keys;
                        metrics_updater.active_boards.set(keys.len() as f64);

                        if !keys.is_empty() {
                            match connection.mget::<_, Vec<Option<String>>>(&keys).await {
                                Ok(values) => {
                                    let infos: Vec<ActiveInfo> = values
                                        .iter()
                                        .flatten()
                                        .filter_map(|val| {
                                            serde_json::from_str::<ActiveInfo>(val).ok()
                                        })
                                        .collect();

                                    let direct_count = infos
                                        .iter()
                                        .filter(|info| info.is_direct_link == Some(true))
                                        .count();
                                    metrics_updater
                                        .active_direct_boards
                                        .set(direct_count as f64);

                                    let mut session_counts: HashMap<(&str, &str, &str), f64> =
                                        BOOL_LABEL_VALUES
                                            .iter()
                                            .flat_map(|&mobile| {
                                                BOOL_LABEL_VALUES.iter().flat_map(move |&direct| {
                                                    COUNTY_LABEL_VALUES.iter().map(move |&county| {
                                                        ((mobile, direct, county), 0.0)
                                                    })
                                                })
                                            })
                                            .collect();

                                    for info in &infos {
                                        let mobile_label = bool_label(info.is_mobile);
                                        let direct_label =
                                            bool_label(info.is_direct_link == Some(true));
                                        let county_lbl = county_label(info.county.as_deref());
                                        *session_counts
                                            .get_mut(&(mobile_label, direct_label, county_lbl))
                                            .unwrap() += 1.0;
                                    }

                                    for mobile_label in BOOL_LABEL_VALUES {
                                        for direct_label in BOOL_LABEL_VALUES {
                                            for county_lbl in COUNTY_LABEL_VALUES {
                                                metrics_updater
                                                    .sessions
                                                    .with_label_values(&[
                                                        mobile_label,
                                                        direct_label,
                                                        county_lbl,
                                                    ])
                                                    .set(
                                                        session_counts[&(
                                                            mobile_label,
                                                            direct_label,
                                                            county_lbl,
                                                        )],
                                                    );
                                            }
                                        }
                                    }
                                }
                                Err(_) => {
                                    eprintln!(
                                        "Warning: Failed to read heartbeats for direct-link metric"
                                    );
                                }
                            }
                        } else {
                            metrics_updater.active_direct_boards.set(0.0);
                            for mobile_label in BOOL_LABEL_VALUES {
                                for direct_label in BOOL_LABEL_VALUES {
                                    for county_lbl in COUNTY_LABEL_VALUES {
                                        metrics_updater
                                            .sessions
                                            .with_label_values(&[
                                                mobile_label,
                                                direct_label,
                                                county_lbl,
                                            ])
                                            .set(0.0);
                                    }
                                }
                            }
                        }
                    }
                    Err(_) => {
                        eprintln!("Warning: Failed to update metrics from Redis");
                    }
                }
            } else {
                eprintln!("Warning: Failed to connect to Redis for metrics update");
            }
        }
    });

    let redis_clients = AppState {
        master,
        replicas,
        key,
        metrics: metrics.clone(),
    };

    let cors = CorsLayer::new()
        .allow_methods([Method::GET, Method::POST])
        .allow_credentials(true)
        .allow_origin([
            "http://localhost:3000".parse::<HeaderValue>().unwrap(),
            "https://tavla.dev.entur.no".parse::<HeaderValue>().unwrap(),
            "https://tavla.entur.no".parse::<HeaderValue>().unwrap(),
            "http://localhost:5173".parse::<HeaderValue>().unwrap(),
            "https://vis-tavla.entur.no".parse::<HeaderValue>().unwrap(),
            "https://vis-tavla.dev.entur.no"
                .parse::<HeaderValue>()
                .unwrap(),
        ]);

    let app = Router::new()
        .route("/active", get(active_boards))
        .route("/subscribe/:bid", get(subscribe))
        .route("/refresh/:bid", post(trigger))
        .route("/update", post(update))
        .route("/update/:bid", post(update_board))
        .route("/alive", get(check_health))
        .route("/reset", post(reset_active))
        .route("/active/bids", get(active_board_ids))
        .route("/heartbeat", post(heartbeat))
        .route("/metrics", get(metrics_handler))
        .route("/heartbeat/active", get(active_boards_heartbeat))
        .route("/heartbeat/last-seen", post(last_seen))
        .with_state(redis_clients)
        .layer(cors);

    axum::serve(listener, app)
        .with_graceful_shutdown(graceful_shutdown(runtime_status, task_tracker))
        .await
        .expect("Failed to start server")
}

async fn reset_active(
    AuthBearer(token): AuthBearer,
    State(mut state): State<AppState>,
) -> Result<StatusCode, AppError> {
    if token != state.key {
        return Ok(StatusCode::UNAUTHORIZED);
    }
    let _: () = state.master.publish("update", vec![0]).await?;
    time::sleep(Duration::from_secs(5)).await;
    let _: () = state.master.set("active_boards", 0).await?;
    Ok(StatusCode::OK)
}

async fn metrics_handler(State(state): State<AppState>) -> Result<Response<Body>, StatusCode> {
    let encoder = TextEncoder::new();
    let metric_families = state.metrics.registry.gather();
    let mut buffer = Vec::new();

    if encoder.encode(&metric_families, &mut buffer).is_err() {
        return Err(StatusCode::INTERNAL_SERVER_ERROR);
    }

    Response::builder()
        .header("Content-Type", encoder.format_type())
        .body(Body::from(buffer))
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)
}

#[derive(Serialize, Deserialize)]
pub struct HeartbeatResponse {
    pub count: usize,
    pub clients: Vec<ActiveInfo>,
}

async fn active_boards_heartbeat(
    AuthBearer(token): AuthBearer,
    State(state): State<AppState>,
) -> Result<Json<HeartbeatResponse>, StatusCode> {
    if token != state.key {
        return Err(StatusCode::UNAUTHORIZED);
    }

    let mut connection = state
        .replicas
        .get_multiplexed_async_connection()
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let keys: Vec<String> = redis::cmd("KEYS")
        .arg("heartbeat:*")
        .query_async(&mut connection)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let mut clients = Vec::new();

    for key in keys {
        if let Ok(val) = connection.clone().get::<_, String>(&key).await {
            if let Ok(client_info) = serde_json::from_str::<ActiveInfo>(&val) {
                clients.push(client_info);
            }
        }
    }

    Ok(Json(HeartbeatResponse {
        count: clients.len(),
        clients,
    }))
}

#[derive(Deserialize)]
struct LastSeenRequest {
    bids: Vec<String>,
}

async fn last_seen(
    AuthBearer(token): AuthBearer,
    State(state): State<AppState>,
    Json(payload): Json<LastSeenRequest>,
) -> Result<Json<HashMap<String, Option<u64>>>, StatusCode> {
    if token != state.key {
        return Err(StatusCode::UNAUTHORIZED);
    }

    if payload.bids.len() > LAST_SEEN_MAX_BIDS {
        return Err(StatusCode::BAD_REQUEST);
    }

    let mut connection = state
        .replicas
        .get_multiplexed_async_connection()
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let last_seen = fetch_last_seen(&mut connection, &payload.bids)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(last_seen))
}

/// Looks up `last_seen` for each bid with a single MGET. A bid maps to `None`
/// if it has no heartbeat, the entry can't be parsed, or it lacks `last_seen`.
async fn fetch_last_seen(
    connection: &mut MultiplexedConnection,
    bids: &[String],
) -> redis::RedisResult<HashMap<String, Option<u64>>> {
    if bids.is_empty() {
        return Ok(HashMap::new());
    }

    let keys: Vec<String> = bids.iter().map(|bid| format!("heartbeat:{bid}")).collect();

    // Explicit MGET: redis-rs' mget() sends GET when given a single key.
    let values: Vec<Option<String>> = redis::cmd("MGET")
        .arg(&keys)
        .query_async(connection)
        .await?;

    Ok(bids
        .iter()
        .cloned()
        .zip(values)
        .map(|(bid, value)| {
            let last_seen = value
                .and_then(|v| serde_json::from_str::<ActiveInfo>(&v).ok())
                .and_then(|info| info.last_seen);
            (bid, last_seen)
        })
        .collect())
}

async fn check_health(State(mut state): State<AppState>) -> Result<StatusCode, AppError> {
    if !state.replicas.check_connection() {
        return Ok(StatusCode::INTERNAL_SERVER_ERROR);
    }
    state.master.get::<&str, i32>("active_boards").await?;
    Ok(StatusCode::OK)
}

async fn active_board_ids(
    AuthBearer(token): AuthBearer,
    State(state): State<AppState>,
) -> Result<Response<Body>, AppError> {
    if token != state.key {
        return Response::builder()
            .status(StatusCode::UNAUTHORIZED)
            .body(Body::from(vec![]))
            .map_err(|_| AppError::from(anyhow::anyhow!("Failed to build response")));
    }

    let mut connection = state.replicas.get_multiplexed_async_connection().await?;

    let channels: Vec<String> = redis::cmd("PUBSUB")
        .arg("CHANNELS")
        .query_async(&mut connection)
        .await?;

    let filtered_channels: Vec<String> = channels
        .into_iter()
        .filter(|channel| channel != "update")
        .collect();

    let count = filtered_channels.len();

    let response = json!(
        {
            "channels": filtered_channels,
            "count": count
        }
    );
    let json_body = serde_json::to_string(&response)?;

    Ok(Response::new(Body::from(json_body)))
}

async fn active_boards(
    AuthBearer(token): AuthBearer,
    State(mut state): State<AppState>,
) -> Result<Response<Body>, AppError> {
    if token != state.key {
        return Response::builder()
            .status(StatusCode::UNAUTHORIZED)
            .body(Body::from((0).to_string()))
            .map_err(|_| AppError::from(anyhow::anyhow!("Failed to build response")));
    }
    let active_boards = state.master.get::<&str, i32>("active_boards").await?;
    Ok(Response::new(Body::from(active_boards.to_string())))
}

async fn trigger(
    Path(bid): Path<String>,
    AuthBearer(token): AuthBearer,
    State(mut state): State<AppState>,
    Json(payload): Json<Value>,
) -> Result<StatusCode, AppError> {
    if token != state.key {
        return Ok(StatusCode::UNAUTHORIZED);
    }
    let _: () = state
        .master
        .publish(bid, BoardAction::Refresh { payload })
        .await?;
    Ok(StatusCode::OK)
}

async fn update(
    AuthBearer(token): AuthBearer,
    State(mut state): State<AppState>,
) -> Result<StatusCode, AppError> {
    if token != state.key {
        return Ok(StatusCode::UNAUTHORIZED);
    }
    let _: () = state.master.publish("update", vec![0]).await?;
    Ok(StatusCode::OK)
}

async fn update_board(
    AuthBearer(token): AuthBearer,
    State(mut state): State<AppState>,
    Path(bid): Path<String>,
) -> Result<StatusCode, AppError> {
    if token != state.key {
        return Ok(StatusCode::UNAUTHORIZED);
    }
    let _: () = state
        .master
        .publish(bid, to_string(&BoardAction::Update)?)
        .await?;
    Ok(StatusCode::OK)
}

async fn subscribe(
    Path(bid): Path<String>,
    State(state): State<AppState>,
) -> Result<Message, AppError> {
    let mut pubsub = state.replicas.get_async_pubsub().await?;
    pubsub.subscribe(bid).await?;
    pubsub.subscribe("update").await?;

    let _guard = Guard::new(state.master.clone());

    let mut msg_stream = pubsub.on_message();
    let res = tokio::select! {
            Some(msg) = msg_stream.next() => {
                let channel = msg.get_channel_name();
                if channel == "update" {
                    Message::Update
                } else {
                let payload = msg.get_payload::<BoardAction>()?;

                match payload {
                    BoardAction::Refresh { payload } => Message::Refresh { payload },
                    BoardAction::Update => Message::Update,
                }
            }
        }
        () = time::sleep(Duration::from_secs(SUBSCRIBE_TIMEOUT_SECS)) => {
            Message::Timeout
        }
    };

    Ok(res)
}

async fn heartbeat(
    State(state): State<AppState>,
    body: String,
) -> Result<Json<HeartbeatAck>, AppError> {
    let payload: HeartbeatPayload = serde_json::from_str(&body)?;

    let mut connection = state.master.clone();

    let county = match payload.county {
        Some(c) => Some(c),
        None if payload.is_direct_link == Some(true) => {
            resolve_county(&mut connection, &payload.bid).await
        }
        None => None,
    };

    let now_ms = SystemTime::now().duration_since(UNIX_EPOCH)?.as_millis() as u64;

    let key = format!("heartbeat:{}", payload.bid);
    let value = serde_json::to_string(
        &(ActiveInfo {
            bid: payload.bid,
            tid: payload.tid,
            is_mobile: is_mobile_user_agent(&payload.browser),
            screen_width: payload.screen_width,
            screen_height: payload.screen_height,
            app: payload.app,
            is_direct_link: payload.is_direct_link,
            county,
            last_seen: Some(now_ms),
        }),
    )?;

    let _: () = connection.set_ex(key, value, HEARTBEAT_TTL_SECS).await?;

    Ok(Json(HeartbeatAck { time: now_ms }))
}
