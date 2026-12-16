export type GeoLayer =
    | 'address'
    | 'street'
    | 'stopPlace'
    | 'groupOfStopPlaces'
    | 'poi'
    | 'place'

export type GeoProperties = {
    id?: string
    names?: {
        default?: string
        display?: string
    }
    layer?: GeoLayer
    address?: {
        county?: string
    }
    stopPlaceTypes?: StopPlaceType[]
}

export type StopPlaceType =
    | 'onstreetBus'
    | 'onstreetTram'
    | 'airport'
    | 'railStation'
    | 'metroStation'
    | 'busStation'
    | 'coachStation'
    | 'tramStation'
    | 'harbourPort'
    | 'ferryPort'
    | 'ferryStop'
    | 'liftStation'
    | 'vehicleRailInterchange'
    | 'other'

export function isStopPlace(layer?: GeoLayer): boolean {
    return layer === 'stopPlace'
}
