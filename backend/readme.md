# Backend

## Kom raskt i gang (anbefalt)

Raskeste oppsett på macOS:

```sh
# Start Redis
./start-redis.sh

# Kjør backenden
./run-local.sh

# Test API-et
curl localhost:3001/active -H "Authorization: Bearer super_secret_key"
```

Stopp alt:
```sh
./stop-redis.sh
```

## Manuelt oppsett

### Installer Rust

Rust installeres og oppdateres enklest med rustup:

```sh
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### Installer Redis

Backenden trenger Redis. Last ned Redis her:
[Redis](https://redis.io/docs/latest/get-started/)

### Start Redis

`start-redis.sh` gjør dette for deg. Vil du gjøre det manuelt:

```sh
redis-server --requirepass super_secret_redis_pw
```

I en ny terminal, sett telleren for aktive tavler til 0. `/alive` leser den, og gir feil hvis den mangler:

```sh
redis-cli -a super_secret_redis_pw set active_boards 0
```

## Miljøvariabler

| Variabel | Påkrevd | Standard | Beskrivelse |
|----------|---------|---------|-------------|
| HOST | Nei | 127.0.0.1 | Adressen serveren lytter på |
| PORT | Nei | 3001 | HTTP-port |
| BACKEND_API_KEY | Ja | – | Bearer-token for beskyttede endepunkt |
| REDIS_PASSWORD | Ja | – | Passord for Redis |
| REDIS_HOST | Ja | – | Redis-host (127.0.0.1 lokalt) |
| REDIS_PORT | Ja | – | Redis-port (6379 lokalt) |

Eksempel (kan limes rett inn):
```sh
export HOST="127.0.0.1"
export PORT="3001"
export BACKEND_API_KEY="super_secret_key"
export REDIS_PASSWORD="super_secret_redis_pw"
export REDIS_HOST="127.0.0.1"
export REDIS_PORT="6379"
```

---

## Kjør

Kjør fra `backend`-mappen:
```sh
cargo run
```

## Verifiser

Test at serveren svarer:
```sh
curl localhost:3001/active -H "Authorization: Bearer super_secret_key"
```
Dette skal returnere `0` (siden du nettopp satte telleren til 0).

## Koble mot frontend

For at frontend skal bruke din lokale backend må backend-URL midlertidig endres. **Ikke commit denne endringen.**

Gå til `tavla/src/utils/backendUrl.ts` og endre funksjonen `getBackendUrl` til:
```ts
export function getBackendUrl() {
    return 'http://127.0.0.1:3001'
}
```

Frontend trenger også en `.env.local` i `tavla/`-mappen (frontend-roten) med:
```
BACKEND_API_KEY="super_secret_key"
```

Ikke legg denne filen i git. Du skal nå kunne trykke «Oppdater tavle» lokalt.

---

## Arkitektur og flyt

Backend fungerer som et tynt lag mellom frontend og Redis pub/sub. Redis brukes bare til pub/sub og heartbeat, ikke til å lagre tavler eller brukere (det ligger i Firestore).

Tavler som står på skjermer må kunne oppdateres uten at noen laster inn nettleseren på nytt. Websockets hadde vært det naturlige valget, men plattformen tillot det ikke, så vi bruker long-poll i stedet: tavlen holder et kall åpent til det kommer en melding eller kallet får timeout, og kobler seg så på igjen. Da ser det ut som om forbindelsen alltid er åpen.

Flyten:

1. Frontend kaller REST-endepunkt (for eksempel `/refresh/:bid`).
2. Backend publiserer en melding til Redis-kanalen for den aktuelle tavlen (eller til felleskanalen `update`).
3. Frontend holder et long-poll-liknende kall mot `/subscribe/:bid` som returnerer første relevante hendelse (eller timeout etter 90 sekunder, `SUBSCRIBE_TIMEOUT_SECS`).
4. Antall aktive tavler spores i Redis-nøkkelen `active_boards` (inkrement/dekrement via Guard-mekanisme i koden).

Kanaler i Redis:
- `update` – brukes for generelle oppdateringer som gjelder alle tavler
- `<board-id>` – spesifikk kanal for én tavle

Timeout-mønsteret gjør at klienten må fornye abonnement med jevne intervaller (unngår hengende forbindelser).

I dev og prd kjører Redis som Google Memorystore, satt opp med Team Plattforms Terraform-modul i [`entur/tavla-deployment-config`](https://github.com/entur/tavla-deployment-config). Modulen legger `REDIS_HOST`, `REDIS_PORT` og `REDIS_PASSWORD` i Secret Manager, og backenden henter dem via `common.secrets.redis` i `helm/backend/values.yaml`.

## Endepunkter (oversikt)

| Metode | Path | Auth | Beskrivelse |
|--------|------|------|-------------|
| GET | `/alive` | Nei | Helsesjekk (kobling til Redis) |
| GET | `/active` | Ja (Bearer) | Returnerer antall aktive tavler (`active_boards`) |
| GET | `/active/bids` | Ja (Bearer) | Liste over aktive tavlekanaler og teller |
| GET | `/subscribe/:bid` | Nei | Long-poll: venter på hendelse / timeout |
| POST | `/refresh/:bid` | Ja (Bearer) | Publiserer refresh-hendelse med payload |
| POST | `/update/:bid` | Ja (Bearer) | Publiserer update for én tavle |
| POST | `/update` | Ja (Bearer) | Publiserer update til alle |
| POST | `/reset` | Ja (Bearer) | Nullstiller `active_boards` etter å ha trigget update |
| POST | `/heartbeat` | Nei | Tavlen melder at den vises |
| GET | `/heartbeat/active` | Ja (Bearer) | Alle aktive heartbeats med detaljer |
| POST | `/heartbeat/last-seen` | Ja (Bearer) | Henter `last_seen` for opptil 1000 tavler |
| GET | `/metrics` | Nei | Prometheus-metrikker |

## Endepunkter (detaljert)

### GET /alive
Returnerer 200 hvis backenden får kontakt med Redis og kan lese `active_boards`. Ellers 500.

### GET /active
Krever bearer-token. Returnerer et heltall (ren tekst) med antall aktive tavler. Tallet er en teller i Redis som går opp og ned når tavler kobler seg på og av, og kan derfor bli feil over tid (se `/reset`). `/active/bids` gir et riktigere bilde.

### GET /active/bids
Krever bearer-token. Returnerer JSON:
```json
{
    "channels": ["board_123", "board_456"],
    "count": 2
}
```

### GET /subscribe/:bid
Abonnerer på tavle-ID `:bid` + felleskanalen `update`. Returnerer første hendelse eller timeout (90 sekunder):
```json
{ "type": "refresh", "payload": { /* valgfri JSON */ } }
{ "type": "update" }
{ "type": "timeout" }
```

### POST /refresh/:bid
Publiserer en refresh med egendefinert payload.
Body: vilkårlig JSON. Eksempel:
```json
{ "reason": "manual", "ts": 1737623891 }
```
Respons: 200.

### POST /update/:bid
Publiserer en generell `update` for én tavle. Ingen payload nødvendig.

### POST /update
Publiserer et `update`-signal som gjelder alle tavler.

### POST /reset
Publiserer først en `update` til alle, venter noen sekunder og setter deretter `active_boards = 0`.

### POST /heartbeat
Kalles av tavla-visning med jevne mellomrom så lenge en tavle vises. Pub/sub sier bare hvilke tavler som lytter, mens heartbeat sier noe om hvilke som faktisk vises. Lagres som `heartbeat:<bid>` i Redis med 24 timers TTL, så en tavle som slutter å sende forsvinner av seg selv. Rå user agent lagres ikke, bare om det er en mobil.

Body:
```json
{
  "bid": "abc",
  "tid": "<uuid per nettleserfane>",
  "browser": "<user agent>",
  "screen_width": 1920,
  "screen_height": 1080,
  "app": "<app-navn>",
  "is_direct_link": false,
  "county": "Oslo"
}
```
`app`, `is_direct_link` og `county` er valgfrie. Respons: `{ "time": <ms siden epoch> }`, som tavla-visning bruker til å holde klokken riktig.

### GET /heartbeat/active
Krever bearer-token. Returnerer `{ "count": n, "clients": [...] }` med det som er lagret for hver aktive heartbeat.

### POST /heartbeat/last-seen
Krever bearer-token. Henter `last_seen` (ms siden epoch) fra `heartbeat:<bid>` for opptil 1000 tavler med én `MGET`.
Body:
```json
{ "bids": ["abc", "def"] }
```
Respons:
```json
{ "abc": 1765100000000, "def": null }
```
`null` betyr ingen heartbeat siste 24 t, en gammel oppføring uten `last_seen`, eller en oppføring som ikke kan leses. Bare `last_seen` leses fra oppføringen, så endringer i andre felt i heartbeat-cachen påvirker ikke endepunktet. Flere enn 1000 bids gir 400.

### GET /metrics
Prometheus-format, uten auth. Prometheus i klyngen henter dette direkte fra poden (`common.container.prometheus` i `helm/backend/values.yaml`). Tallene regnes ut fra heartbeat-nøklene hvert 10. minutt (`METRICS_UPDATE_INTERVAL_SECS`). Metrikkene er beskrevet i [docs/logging.md](../docs/logging.md#6-prometheus-metrikker-og-grafana).

## Meldingsmodeller

Publisering til Redis (internt):
- `BoardAction::Refresh { payload }`
- `BoardAction::Update`

Respons fra `/subscribe/:bid`:
- `{ "type": "refresh", "payload": { ... } }`
- `{ "type": "update" }`
- `{ "type": "timeout" }`

## Feilhåndtering og statuskoder

| Status | Situasjon | Body |
|--------|-----------|------|
| 200 | Suksess | Varierende (tekst eller JSON) |
| 401 | Feil / manglende bearer | Tom body |
| 500 | Intern feil (Redis, serialisering, osv.) | Tom body |

`AppError` konverterer alle feil til en generisk 500 uten detaljlekkasje.

## Typiske feilsituasjoner

| Problem | Årsak | Løsning |
|---------|-------|--------|
| 401 Unauthorized | Feil token | Sjekk verdien i frontend `.env.local` vs backend eksport |
| `/subscribe` gir kun timeout | Ingen publisering skjer | Test med `POST /refresh/:bid` og se om klient får svar |
| `active_boards` blir ikke 0 | Klienter forsvinner uten opprydding | Kall `/reset` eller sett nøkkelen manuelt |
| 500 på /alive | Redis utilgjengelig, eller `active_boards` mangler | Sjekk at Redis kjører, at passordet stemmer og at `active_boards` er satt |
| Ingen endring i UI | Feil tavle-ID brukt | Verifiser `:bid` i både subscribe og refresh-kall |

