import type * as Types from 'types/operations';

import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const LinesFragment = new TypedDocumentString(`
    fragment lines on Quay {
  lines {
    id
    publicCode
    name
    transportMode
    transportSubmode
  }
}
    `, {"fragmentName":"lines"}) as unknown as TypedDocumentString<Types.TLinesFragment, unknown>;
export const QuayFragment = new TypedDocumentString(`
    fragment quay on Quay {
  id
  publicCode
  name
  description
  stopPlace {
    transportMode
  }
  ...lines
}
    fragment lines on Quay {
  lines {
    id
    publicCode
    name
    transportMode
    transportSubmode
  }
}`, {"fragmentName":"quay"}) as unknown as TypedDocumentString<Types.TQuayFragment, unknown>;
export const DriveDistanceQuery = new TypedDocumentString(`
    query driveDistance($from: InputCoordinates!, $to: InputCoordinates!) {
  trip(
    from: { coordinates: $from }
    to: { coordinates: $to }
    modes: { directMode: car, transportModes: [] }
  ) {
    tripPatterns {
      duration
      streetDistance
      legs {
        expectedStartTime
        expectedEndTime
        mode
        distance
        line {
          id
          publicCode
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<Types.TDriveDistanceQuery, Types.TDriveDistanceQueryVariables>;
export const QuayEstimatedCallsQuery = new TypedDocumentString(`
    query QuayEstimatedCalls($quayId: String!, $arrivalDeparture: ArrivalDeparture = departures) {
  quay(id: $quayId) {
    estimatedCalls(
      numberOfDepartures: 1000
      numberOfDeparturesPerLineAndDestinationDisplay: 1
      timeRange: 2592000
      includeCancelledTrips: true
      arrivalDeparture: $arrivalDeparture
    ) {
      destinationDisplay {
        frontText
      }
      serviceJourney {
        line {
          id
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<Types.TQuayEstimatedCallsQuery, Types.TQuayEstimatedCallsQueryVariables>;
export const StopPlaceCoordinatesQuery = new TypedDocumentString(`
    query stopPlaceCoordinates($id: String!) {
  stopPlace(id: $id) {
    id
    longitude
    latitude
  }
}
    `) as unknown as TypedDocumentString<Types.TStopPlaceCoordinatesQuery, Types.TStopPlaceCoordinatesQueryVariables>;
export const StopPlaceQuaysQuery = new TypedDocumentString(`
    query stopPlaceQuays($placeId: String!) {
  stopPlace(id: $placeId) {
    quays {
      ...quay
    }
  }
}
    fragment lines on Quay {
  lines {
    id
    publicCode
    name
    transportMode
    transportSubmode
  }
}
fragment quay on Quay {
  id
  publicCode
  name
  description
  stopPlace {
    transportMode
  }
  ...lines
}`) as unknown as TypedDocumentString<Types.TStopPlaceQuaysQuery, Types.TStopPlaceQuaysQueryVariables>;
export const StopPlacesHaveDeparturesQuery = new TypedDocumentString(`
    query StopPlacesHaveDepartures($ids: [String]) {
  stopPlaces(ids: $ids) {
    id
    quays {
      lines {
        transportMode
        transportSubmode
      }
    }
  }
}
    `) as unknown as TypedDocumentString<Types.TStopPlacesHaveDeparturesQuery, Types.TStopPlacesHaveDeparturesQueryVariables>;
export const WalkDistanceQuery = new TypedDocumentString(`
    query walkDistance($from: InputCoordinates!, $to: InputCoordinates!) {
  trip(
    from: { coordinates: $from }
    to: { coordinates: $to }
    modes: { directMode: foot, transportModes: [] }
  ) {
    tripPatterns {
      duration
      streetDistance
      legs {
        expectedStartTime
        expectedEndTime
        mode
        distance
        line {
          id
          publicCode
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<Types.TWalkDistanceQuery, Types.TWalkDistanceQueryVariables>;