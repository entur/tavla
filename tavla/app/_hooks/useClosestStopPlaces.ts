import type { NormalizedDropdownItemType } from '@entur/dropdown'
import {
    fetchClosestStopPlaces,
    type GeoCoordinate,
    type Place,
} from 'app/(innlogget)/utils/fetch'
import { useEffect, useMemo, useState } from 'react'

function useClosestStopPlaces(
    coordinates: GeoCoordinate | undefined,
    numberOfStopPlaces: number,
    areaRadiusInKm: number,
) {
    const [closestStopPlaceItems, setClosestStopPlaceItems] = useState<
        NormalizedDropdownItemType<Place>[]
    >([])
    const [selectedClosestStopPlaces, setSelectedClosestStopPlaces] = useState<
        NormalizedDropdownItemType<Place>[] | null
    >(null)

    const [loadedCoordinatesKey, setLoadedCoordinatesKey] = useState<
        string | null
    >(null)

    const { lat, lon } = coordinates ?? { lat: 0, lon: 0 }
    const coordinatesKey = `${lat},${lon}`
    const hasCoordinates = !(lat === 0 && lon === 0)
    const isLoading = hasCoordinates && loadedCoordinatesKey !== coordinatesKey

    useEffect(() => {
        if (lat === 0 && lon === 0) {
            setClosestStopPlaceItems([])
            setLoadedCoordinatesKey(null)
            return
        }

        let cancelled = false
        setClosestStopPlaceItems([])
        fetchClosestStopPlaces({ lat, lon }, numberOfStopPlaces, areaRadiusInKm)
            .then((items) => {
                if (!cancelled) {
                    setClosestStopPlaceItems(items)
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setClosestStopPlaceItems([])
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadedCoordinatesKey(`${lat},${lon}`)
                }
            })
        return () => {
            cancelled = true
        }
    }, [lat, lon, numberOfStopPlaces, areaRadiusInKm])

    const allClosestItems = useMemo(() => {
        const itemsWithDistance = closestStopPlaceItems.map((item) => {
            if (!coordinates || !item.value.coordinates) return item
            const dist = haversineDistance(coordinates, item.value.coordinates)
            return {
                ...item,
                label: `${item.label} (${formatDistance(dist)})`,
            }
        })

        return itemsWithDistance
    }, [closestStopPlaceItems, coordinates])

    return {
        closestStopPlaceItems,
        allClosestItems,
        isLoading,
        selectedClosestStopPlaces,
        setSelectedClosestStopPlaces,
    }
}

export { useClosestStopPlaces }

function haversineDistance(a: GeoCoordinate, b: GeoCoordinate): number {
    const R = 6371000 // Earth radius in meters
    const toRad = (deg: number) => (deg * Math.PI) / 180
    const dLat = toRad(b.lat - a.lat)
    const dLon = toRad(b.lon - a.lon)
    const sinLat = Math.sin(dLat / 2)
    const sinLon = Math.sin(dLon / 2)
    const h =
        sinLat * sinLat +
        Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLon * sinLon
    return 2 * R * Math.asin(Math.sqrt(h))
}

function formatDistance(meters: number): string {
    if (meters < 1000) return `${Math.round(meters)} m`
    return `${(meters / 1000).toFixed(1)} km`
}
