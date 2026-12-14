import type { BoardDB } from 'types/db-types/boards'
import { getBackendUrl } from 'utils/backendUrl'
import { logToGcp } from 'utils/logging'

const MAX_BIDS_PER_REQUEST = 100
const TIMEOUT_MS = 3000

/**
 * Fetches when each board last sent a heartbeat, from the backend's heartbeat cache.
 * Boards without a heartbeat in the last 24 hours, and boards in a request that fails, are left out.
 * @param bids - IDs of the boards to look up
 * @returns Map from board ID to last heartbeat (ms since epoch)
 */
export async function getLastSeen(
    bids: BoardDB['id'][],
): Promise<Record<string, number>> {
    const chunks = Array.from(
        { length: Math.ceil(bids.length / MAX_BIDS_PER_REQUEST) },
        (_, i) =>
            bids.slice(
                i * MAX_BIDS_PER_REQUEST,
                (i + 1) * MAX_BIDS_PER_REQUEST,
            ),
    )

    const results = await Promise.all(chunks.map(fetchLastSeenChunk))

    return Object.fromEntries(
        results
            .flatMap((result) => Object.entries(result))
            .filter((entry): entry is [string, number] => entry[1] !== null),
    )
}

/**
 * Calls `POST /heartbeat/last-seen` for at most 100 boards.
 * @param bids - IDs of the boards to look up
 * @returns The backend's response, or an empty object if the request fails
 */
async function fetchLastSeenChunk(
    bids: BoardDB['id'][],
): Promise<Record<string, number | null>> {
    try {
        const res = await fetch(`${getBackendUrl()}/heartbeat/last-seen`, {
            method: 'POST',
            body: JSON.stringify({ bids }),
            headers: {
                Authorization: `Bearer ${process.env.BACKEND_API_KEY}`,
                'Content-Type': 'application/json',
            },
            signal: AbortSignal.timeout(TIMEOUT_MS),
        })
        if (!res.ok) {
            logToGcp('warning', 'last-seen request failed', {
                type: 'http',
                method: 'POST',
                path: '/heartbeat/last-seen',
                status: res.status,
            })
            return {}
        }
        return await res.json()
    } catch (error) {
        logToGcp('error', 'last-seen request failed', {
            type: 'http',
            method: 'POST',
            path: '/heartbeat/last-seen',
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
        })
        return {}
    }
}
