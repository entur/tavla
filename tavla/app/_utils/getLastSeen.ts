import 'server-only'
import type { BoardDB } from 'types/db-types/boards'
import { getBackendUrl } from 'utils/backendUrl'
import { logToGcp } from 'utils/logging'

const TIMEOUT_MS = 3000
const PATH = '/heartbeat/last-seen'
const FETCHURL = `${getBackendUrl()}${PATH}`

export type LastSeen = Record<BoardDB['id'], number | undefined>

/**
 * Fetches when each board last sent a heartbeat, from the backend's heartbeat cache.
 * Boards without a heartbeat in the last 24 hours have no value. If the request fails, the map is empty.
 *
 * @param bids - BoardIDs of the boards to look up
 * @returns Map from board ID to last heartbeat (ms since epoch), or undefined if it has none
 */
export async function getLastSeen(bids: BoardDB['id'][]): Promise<LastSeen> {
    if (bids.length === 0) return {}

    try {
        const res = await fetch(FETCHURL, {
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
                path: PATH,
                status: res.status,
            })
            return {}
        }

        const lastSeen: Record<string, number | null> = await res.json()

        return Object.fromEntries(
            Object.entries(lastSeen).map(([bid, timestamp]) => [
                bid,
                timestamp ?? undefined,
            ]),
        )
    } catch (error) {
        logToGcp('error', 'last-seen request failed', {
            type: 'http',
            method: 'POST',
            path: PATH,
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
        })
        return {}
    }
}
