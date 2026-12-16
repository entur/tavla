import * as Sentry from '@sentry/nextjs'
import {
    CLIENT_NAME,
    GRAPHQL_ENDPOINTS,
    type TEndpointNames,
} from 'src/assets/env'
import { logToGcp } from 'src/utils/logging'
import { addMinutesToDate, formatDateToISO } from 'src/utils/time'
import type { TypedDocumentString } from './index'

export enum FetchErrorTypes {
    TIMEOUT = 'Request timed out',
}

type GraphQLResponse<Data> = {
    data?: Data | null
    errors?: { message?: string }[]
}

type FailureKind =
    | 'timeout'
    | 'network'
    | 'invalid-response'
    | 'graphql-errors'
    | 'missing-data'

async function fetchWithTimeout(
    url: RequestInfo | URL,
    options: RequestInit | undefined,
    timeout = 15000,
) {
    const controller = new AbortController()
    const signal = controller.signal

    const timeoutScheduler = setTimeout(() => controller.abort(), timeout)

    try {
        return await fetch(url, { ...options, signal })
    } catch (error) {
        if (signal.aborted) {
            throw new Error(FetchErrorTypes.TIMEOUT, { cause: error })
        }
        throw error
    } finally {
        clearTimeout(timeoutScheduler)
    }
}

export async function fetcher<Data, Variables>([
    query,
    variables,
    endpointName,
    offset,
    timeout,
]: [
    TypedDocumentString<Data, Variables>,
    Variables,
    TEndpointNames,
    number,
    number?,
]) {
    const startTime = formatDateToISO(addMinutesToDate(new Date(), offset))
    const mergedVariables = { ...variables, startTime }

    let status: number | undefined
    let body: GraphQLResponse<Data> | null | undefined

    try {
        const response = await fetchWithTimeout(
            GRAPHQL_ENDPOINTS[endpointName],
            {
                headers: {
                    'Content-Type': 'application/json',
                    'ET-Client-Name': CLIENT_NAME,
                },
                body: JSON.stringify({ query, variables: mergedVariables }),
                method: 'POST',
            },
            timeout,
        )
        status = response.status
        body = (await response.json()) as GraphQLResponse<Data> | null

        if (body?.errors && body.errors.length > 0) {
            throw new Error(
                `GraphQL error: ${body.errors[0]?.message || 'Unknown GraphQL error'}`,
            )
        }

        if (body?.data === null || body?.data === undefined) {
            throw new Error('GraphQL returned null/undefined data')
        }

        return body.data
    } catch (error) {
        const operation = getOperationName(query.toString())
        const kind = getFailureKind(error, status, body)
        const level = getLogLevel(kind, status)

        logToGcp(level, 'graphql request failed', {
            type: 'graphql',
            endpoint: endpointName,
            status,
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
            context: { operation, kind },
        })
        Sentry.captureException(error, {
            level,
            tags: { endpoint: endpointName, operation, kind },
            fingerprint: ['graphql', endpointName, operation, kind],
            extra: {
                status,
                query,
                variables: mergedVariables,
                errors: body?.errors,
                response: kind === 'missing-data' ? body : undefined,
            },
        })
        throw error
    }
}

type TFetchQueryOptions = {
    endpoint: TEndpointNames
    offset?: number
    timeout?: number
}

export async function fetchQuery<Data, Variables>(
    query: TypedDocumentString<Data, Variables>,
    variables: Variables,
    options?: Partial<TFetchQueryOptions>,
) {
    const mergedOptions: TFetchQueryOptions = {
        endpoint: 'journey-planner',
        ...options,
    }
    return fetcher([
        query,
        variables,
        mergedOptions.endpoint,
        mergedOptions.offset ?? 0,
        mergedOptions.timeout,
    ])
}

/** Operation name from a GraphQL document, or `'unknown'`. */
function getOperationName(query: string): string {
    return query.match(/\b(?:query|mutation)\s+(\w+)/)?.[1] ?? 'unknown'
}

/** What kind of failure it was, used for log context and Sentry grouping. */
function getFailureKind<Data>(
    error: unknown,
    status: number | undefined,
    body: GraphQLResponse<Data> | null | undefined,
): FailureKind {
    if (status === undefined) {
        return error instanceof Error &&
            error.message === FetchErrorTypes.TIMEOUT
            ? 'timeout'
            : 'network'
    }
    if (!body) return 'invalid-response'
    if (body.errors && body.errors.length > 0) return 'graphql-errors'
    return 'missing-data'
}

/** `error` when there was no response or a 5xx, otherwise `warning`. */
function getLogLevel(
    kind: FailureKind,
    status: number | undefined,
): 'error' | 'warning' {
    if (kind === 'timeout' || kind === 'network') return 'error'
    return status !== undefined && status >= 500 ? 'error' : 'warning'
}
