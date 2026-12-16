import * as Sentry from '@sentry/nextjs'
import { nanoid } from 'nanoid'
import {
    DriveDistanceQuery,
    StopPlaceCoordinatesQuery,
    WalkDistanceQuery,
} from 'src/graphql'
import { fetchQuery } from 'src/graphql/utils'
import type {
    BoardTileDB,
    Coordinate,
    LocationDB,
    TileColumnDB,
} from 'types/db-types/boards'
import { logToGcp } from 'utils/logging'
import type { z } from 'zod'
import type { closestStopPlacesSchema } from './validation'

const DEFAULT_DEPARTURE_COLUMNS: TileColumnDB[] = [
    'line',
    'destination',
    'time',
]
const DEFAULT_ARRIVAL_COLUMNS: TileColumnDB[] = [
    'line',
    'fromStopPlace',
    'destination',
    'time',
]

export function closestStopPlacesToTiles(
    closestStopPlaces: z.infer<typeof closestStopPlacesSchema>,
    isArrivals = false,
): BoardTileDB[] {
    const columns = isArrivals
        ? DEFAULT_ARRIVAL_COLUMNS
        : DEFAULT_DEPARTURE_COLUMNS
    return closestStopPlaces.map((sp) => ({
        stopPlaceId: sp.id,
        name: sp.name,
        uuid: nanoid(),
        columns,
        county: sp.county,
    }))
}

async function getWalkingDistance(
    from?: Coordinate,
    to?: Coordinate,
): Promise<number | undefined> {
    if (!from || !to) return undefined
    try {
        const response = await fetchQuery(WalkDistanceQuery, {
            from: {
                longitude: from.lng,
                latitude: from.lat,
            },
            to: {
                longitude: to.lng,
                latitude: to.lat,
            },
        })
        return response.trip.tripPatterns[0]?.duration ?? undefined
    } catch (error) {
        logToGcp('error', 'failed to get walking distance', {
            type: 'graphql',
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
            context: {
                from: JSON.stringify(from) ?? 'unknown',
                to: JSON.stringify(to) ?? 'unknown',
            },
        })
        Sentry.captureMessage(
            'getWalkingDistance failed with from-coordinates ' +
                from +
                ' and to-coordinates' +
                to,
        )
        throw error
    }
}

async function getDrivingDistance(
    from?: Coordinate,
    to?: Coordinate,
): Promise<number | undefined> {
    if (!from || !to) return undefined
    try {
        const response = await fetchQuery(DriveDistanceQuery, {
            from: {
                longitude: from.lng,
                latitude: from.lat,
            },
            to: {
                longitude: to.lng,
                latitude: to.lat,
            },
        })
        return response.trip.tripPatterns[0]?.duration ?? undefined
    } catch (error) {
        logToGcp('error', 'failed to get driving distance', {
            type: 'graphql',
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
            context: {
                from: JSON.stringify(from) ?? 'unknown',
                to: JSON.stringify(to) ?? 'unknown',
            },
        })
        Sentry.captureMessage(
            'getDrivingDistance failed with from-coordinates ' +
                from +
                ' and to-coordinates' +
                to,
        )
        throw error
    }
}

async function getStopPlaceCoordinates(
    stopPlaceId?: string,
): Promise<Coordinate> {
    try {
        const response = await fetchQuery(StopPlaceCoordinatesQuery, {
            id: stopPlaceId ?? '',
        })
        return {
            lat: response.stopPlace?.latitude ?? 0,
            lng: response.stopPlace?.longitude ?? 0,
        }
    } catch (error) {
        logToGcp('error', 'failed to get stop place coordinates', {
            type: 'graphql',
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
            context: { stopPlaceId: stopPlaceId ?? 'unknown' },
        })
        Sentry.captureMessage(
            'getStopPlaceCoordinates failed for stopPlaceId ' + stopPlaceId,
        )
        throw error
    }
}

export async function getTileWithWalkingDistance(
    tile: BoardTileDB,
    location: LocationDB | undefined,
): Promise<BoardTileDB> {
    if (!location) {
        delete tile.walkingDistance
        delete tile.drivingDistance
        return tile
    }
    logToGcp('info', 'action invoked: getWalkingDistanceTile', {
        type: 'server-action',
        action: 'getWalkingDistanceTile',
    })
    const fromCoordinates = await getStopPlaceCoordinates(tile.stopPlaceId)
    const toCoordinates = location.coordinate

    const [walkingResult, drivingResult] = await Promise.allSettled([
        getWalkingDistance(fromCoordinates, toCoordinates),
        getDrivingDistance(fromCoordinates, toCoordinates),
    ])

    const walkingDistance =
        walkingResult.status === 'fulfilled' ? walkingResult.value : undefined
    const drivingDistance =
        drivingResult.status === 'fulfilled' ? drivingResult.value : undefined

    const newTile = { ...tile }

    if (walkingDistance !== undefined) {
        newTile.walkingDistance = { distance: walkingDistance }
    } else {
        delete newTile.walkingDistance
    }

    if (drivingDistance !== undefined) {
        newTile.drivingDistance = { distance: drivingDistance }
    } else {
        delete newTile.drivingDistance
    }

    return newTile
}
