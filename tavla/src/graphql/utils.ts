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

async function fetchWithTimeout(
    url: RequestInfo | URL,
    options: RequestInit | undefined,
    timeout = 15000,
) {
    const controller = new AbortController()
    const signal = controller.signal

    const timeoutScheduler = setTimeout(() => controller.abort(), timeout)

    try {
        const response = await fetch(url, { ...options, signal })
        clearTimeout(timeoutScheduler)
        return response
    } catch (error) {
        clearTimeout(timeoutScheduler)
        if (signal.aborted) {
            throw new Error(FetchErrorTypes.TIMEOUT, { cause: error })
        }
        throw error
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
    const operation = getOperationName(query.toString())

    let status: number | undefined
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

        if (!response.ok) {
            throw new Error(
                `GraphQL request failed with status ${response.status}`,
            )
        }

        const res = await response.json()

        if (res.errors?.length > 0) {
            throw new Error(
                `GraphQL error: ${res.errors[0]?.message ?? 'Unknown error'}`,
            )
        }

        if (res.data === null || res.data === undefined) {
            throw new Error('GraphQL response is missing data')
        }

        logToGcp('info', 'graphql request completed', {
            type: 'graphql',
            endpoint: endpointName,
            status,
            context: { operation },
        })

        return res.data as Data
    } catch (error) {
        logToGcp('error', 'graphql request failed', {
            type: 'graphql',
            endpoint: endpointName,
            status,
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
            context: { operation },
        })
        Sentry.captureException(error, {
            tags: { endpoint: endpointName, operation },
            extra: { status, variables: mergedVariables },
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

/**
 * Extracts the operation name from a GraphQL document.
 * @param query - The GraphQL document as a string.
 * @returns The operation name, or `'unknown'` if none is found.
 */
function getOperationName(query: string): string {
    return query.match(/\b(?:query|mutation)\s+(\w+)/)?.[1] ?? 'unknown'
}
