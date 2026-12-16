import type * as Types from 'types/graphql-schema';

/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TArrivalDeparture =
  /** Only show arrivals */
  | 'arrivals'
  /** Show both arrivals and departures */
  | 'both'
  /** Only show departures */
  | 'departures';

/** Input type for coordinates in the WGS84 system */
export type TInputCoordinates = {
  /** The latitude of the place. */
  latitude: number;
  /** The longitude of the place. */
  longitude: number;
};

export type TMode =
  | 'air'
  | 'bicycle'
  | 'bus'
  | 'cableway'
  | 'car'
  | 'coach'
  | 'foot'
  | 'funicular'
  | 'lift'
  | 'metro'
  | 'monorail'
  | 'rail'
  | 'scooter'
  | 'taxi'
  | 'tram'
  | 'trolleybus'
  | 'water';

export type TTransportMode =
  | 'air'
  | 'bus'
  | 'cableway'
  | 'coach'
  | 'funicular'
  | 'lift'
  | 'metro'
  | 'monorail'
  | 'rail'
  | 'taxi'
  | 'tram'
  | 'trolleybus'
  | 'unknown'
  | 'water';

export type TTransportSubmode =
  | 'SchengenAreaFlight'
  | 'airportBoatLink'
  | 'airportLinkBus'
  | 'airportLinkRail'
  | 'airshipService'
  | 'allFunicularServices'
  | 'allHireVehicles'
  | 'allTaxiServices'
  | 'bikeTaxi'
  | 'blackCab'
  | 'cableCar'
  | 'cableFerry'
  | 'canalBarge'
  | 'carTransportRailService'
  | 'chairLift'
  | 'charterTaxi'
  | 'cityTram'
  | 'communalTaxi'
  | 'commuterCoach'
  | 'crossCountryRail'
  | 'dedicatedLaneBus'
  | 'demandAndResponseBus'
  | 'domesticCharterFlight'
  | 'domesticFlight'
  | 'domesticScheduledFlight'
  | 'dragLift'
  | 'expressBus'
  | 'funicular'
  | 'helicopterService'
  | 'highFrequencyBus'
  | 'highSpeedPassengerService'
  | 'highSpeedRail'
  | 'highSpeedVehicleService'
  | 'hireCar'
  | 'hireCycle'
  | 'hireMotorbike'
  | 'hireVan'
  | 'intercontinentalCharterFlight'
  | 'intercontinentalFlight'
  | 'international'
  | 'internationalCarFerry'
  | 'internationalCharterFlight'
  | 'internationalCoach'
  | 'internationalFlight'
  | 'internationalPassengerFerry'
  | 'interregionalRail'
  | 'lift'
  | 'local'
  | 'localBus'
  | 'localCarFerry'
  | 'localPassengerFerry'
  | 'localTram'
  | 'longDistance'
  | 'metro'
  | 'miniCab'
  | 'mobilityBus'
  | 'mobilityBusForRegisteredDisabled'
  | 'nationalCarFerry'
  | 'nationalCoach'
  | 'nationalPassengerFerry'
  | 'nightBus'
  | 'nightRail'
  | 'postBoat'
  | 'postBus'
  | 'rackAndPinionRailway'
  | 'railReplacementBus'
  | 'railShuttle'
  | 'railTaxi'
  | 'regionalBus'
  | 'regionalCarFerry'
  | 'regionalCoach'
  | 'regionalPassengerFerry'
  | 'regionalRail'
  | 'regionalTram'
  | 'replacementRailService'
  | 'riverBus'
  | 'roadFerryLink'
  | 'roundTripCharterFlight'
  | 'scheduledFerry'
  | 'schoolAndPublicServiceBus'
  | 'schoolBoat'
  | 'schoolBus'
  | 'schoolCoach'
  | 'shortHaulInternationalFlight'
  | 'shuttleBus'
  | 'shuttleCoach'
  | 'shuttleFerryService'
  | 'shuttleFlight'
  | 'shuttleTram'
  | 'sightseeingBus'
  | 'sightseeingCoach'
  | 'sightseeingFlight'
  | 'sightseeingService'
  | 'sightseeingTram'
  | 'sleeperRailService'
  | 'specialCoach'
  | 'specialNeedsBus'
  | 'specialTrain'
  | 'streetCableCar'
  | 'suburbanRailway'
  | 'telecabin'
  | 'telecabinLink'
  | 'touristCoach'
  | 'touristRailway'
  | 'trainFerry'
  | 'trainTram'
  | 'tube'
  | 'undefined'
  | 'undefinedFunicular'
  | 'unknown'
  | 'urbanRailway'
  | 'waterTaxi';

export type TLinesFragment = { lines: Array<{ id: string, publicCode: string | null, name: string | null, transportMode: Types.TTransportMode | null, transportSubmode: Types.TTransportSubmode | null }> };

export type TQuayFragment = { id: string, publicCode: string | null, name: string, description: string | null, stopPlace: { transportMode: Array<Types.TTransportMode | null> | null } | null, lines: Array<{ id: string, publicCode: string | null, name: string | null, transportMode: Types.TTransportMode | null, transportSubmode: Types.TTransportSubmode | null }> };

export type TDriveDistanceQueryVariables = Exact<{
  from: Types.TInputCoordinates;
  to: Types.TInputCoordinates;
}>;


export type TDriveDistanceQuery = { trip: { tripPatterns: Array<{ duration: Long | null, streetDistance: number | null, legs: Array<{ expectedStartTime: DateTime, expectedEndTime: DateTime, mode: Types.TMode, distance: number, line: { id: string, publicCode: string | null } | null }> }> } };

export type TQuayEstimatedCallsQueryVariables = Exact<{
  quayId: string;
  arrivalDeparture?: Types.TArrivalDeparture | null | undefined;
}>;


export type TQuayEstimatedCallsQuery = { quay: { estimatedCalls: Array<{ destinationDisplay: { frontText: string | null } | null, serviceJourney: { line: { id: string } } }> } | null };

export type TStopPlaceCoordinatesQueryVariables = Exact<{
  id: string;
}>;


export type TStopPlaceCoordinatesQuery = { stopPlace: { id: string, longitude: number | null, latitude: number | null } | null };

export type TStopPlaceQuaysQueryVariables = Exact<{
  placeId: string;
}>;


export type TStopPlaceQuaysQuery = { stopPlace: { quays: Array<{ id: string, publicCode: string | null, name: string, description: string | null, stopPlace: { transportMode: Array<Types.TTransportMode | null> | null } | null, lines: Array<{ id: string, publicCode: string | null, name: string | null, transportMode: Types.TTransportMode | null, transportSubmode: Types.TTransportSubmode | null }> } | null> | null } | null };

export type TStopPlacesHaveDeparturesQueryVariables = Exact<{
  ids?: Array<string | null | undefined> | string | null | undefined;
}>;


export type TStopPlacesHaveDeparturesQuery = { stopPlaces: Array<{ id: string, quays: Array<{ lines: Array<{ transportMode: Types.TTransportMode | null, transportSubmode: Types.TTransportSubmode | null }> } | null> | null } | null> };

export type TWalkDistanceQueryVariables = Exact<{
  from: Types.TInputCoordinates;
  to: Types.TInputCoordinates;
}>;


export type TWalkDistanceQuery = { trip: { tripPatterns: Array<{ duration: Long | null, streetDistance: number | null, legs: Array<{ expectedStartTime: DateTime, expectedEndTime: DateTime, mode: Types.TMode, distance: number, line: { id: string, publicCode: string | null } | null }> }> } };
