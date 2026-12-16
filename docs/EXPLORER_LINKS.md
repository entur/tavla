# GraphQL Explorer-lenker — Journey Planner v3

Alle spørringene Tavla bruker mot [Journey Planner v3](https://api.entur.io/journey-planner/v3/graphql), samlet med fragmentene de trenger, klare til å kjøres direkte i [GraphQL Explorer](https://api.entur.io/graphql-explorer/journey-planner-v3).

> **Eksempelvariabler** bruker realistiske NSR-IDer:
> - `NSR:StopPlace:59872` → Oslo S
> - `NSR:StopPlace:6013` → Bergen stasjon
> - `NSR:Quay:107371` → Oslo S, plattform 1

---

## `stopPlaceQuays`

**Kildefil:** [`tavla/src/graphql/queries/stopPlaceQuays.graphql`](../tavla/src/graphql/queries/stopPlaceQuays.graphql)

**Beskrivelse:** Henter stoppestedets perronger med linjer. Brukes både til transportikonene i tile-headeren og som grunnlag for redigeringspanelet.

**Fragmenter:** `quay`, `lines`

**Eksempelvariabler:**
```json
{
  "placeId": "NSR:StopPlace:59872"
}
```

**[Åpne i GraphQL Explorer](https://api.entur.io/graphql-explorer/journey-planner-v3?query=query%20stopPlaceQuays%28%24placeId%3A%20String%21%29%20%7B%0A%20%20%20%20stopPlace%28id%3A%20%24placeId%29%20%7B%0A%20%20%20%20%20%20%20%20quays%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20...quay%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%7D%0A%7D%0A%0Afragment%20quay%20on%20Quay%20%7B%0A%20%20%20%20id%0A%20%20%20%20publicCode%0A%20%20%20%20name%0A%20%20%20%20description%0A%20%20%20%20stopPlace%20%7B%0A%20%20%20%20%20%20%20%20transportMode%0A%20%20%20%20%7D%0A%20%20%20%20...lines%0A%7D%0A%0Afragment%20lines%20on%20Quay%20%7B%0A%20%20%20%20lines%20%7B%0A%20%20%20%20%20%20%20%20id%0A%20%20%20%20%20%20%20%20publicCode%0A%20%20%20%20%20%20%20%20name%0A%20%20%20%20%20%20%20%20transportMode%0A%20%20%20%20%20%20%20%20transportSubmode%0A%20%20%20%20%7D%0A%7D&operationName=stopPlaceQuays&variables=%7B%22placeId%22%3A%22NSR%3AStopPlace%3A59872%22%7D)**

---

## `walkDistance`

**Kildefil:** [`tavla/src/graphql/queries/walkingDistance.graphql`](../tavla/src/graphql/queries/walkingDistance.graphql)

**Beskrivelse:** Beregner gangavstand og reisetid mellom to koordinater via Journey Planner.

**Fragmenter:** ingen

**Eksempelvariabler:**
```json
{
  "from": {
    "latitude": 59.9127,
    "longitude": 10.7461
  },
  "to": {
    "latitude": 59.9139,
    "longitude": 10.7522
  }
}
```

**[Åpne i GraphQL Explorer](https://api.entur.io/graphql-explorer/journey-planner-v3?query=query%20walkDistance%28%24from%3A%20InputCoordinates%21%2C%20%24to%3A%20InputCoordinates%21%29%20%7B%0A%20%20%20%20trip%28%0A%20%20%20%20%20%20%20%20from%3A%20%7B%20coordinates%3A%20%24from%20%7D%0A%20%20%20%20%20%20%20%20to%3A%20%7B%20coordinates%3A%20%24to%20%7D%0A%20%20%20%20%20%20%20%20modes%3A%20%7B%20directMode%3A%20foot%2C%20transportModes%3A%20%5B%5D%20%7D%0A%20%20%20%20%29%20%7B%0A%20%20%20%20%20%20%20%20tripPatterns%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20duration%0A%20%20%20%20%20%20%20%20%20%20%20%20streetDistance%0A%20%20%20%20%20%20%20%20%20%20%20%20legs%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20expectedStartTime%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20expectedEndTime%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20mode%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20distance%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20line%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20id%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20publicCode%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%7D%0A%7D&operationName=walkDistance&variables=%7B%22from%22%3A%7B%22latitude%22%3A59.9127%2C%22longitude%22%3A10.7461%7D%2C%22to%22%3A%7B%22latitude%22%3A59.9139%2C%22longitude%22%3A10.7522%7D%7D)**

---

## `driveDistance`

**Kildefil:** [`tavla/src/graphql/queries/drivingDistance.graphql`](../tavla/src/graphql/queries/drivingDistance.graphql)

**Beskrivelse:** Beregner kjøreavstand og reisetid mellom to koordinater via Journey Planner.

**Fragmenter:** ingen

**Eksempelvariabler:**
```json
{
  "from": {
    "latitude": 59.9127,
    "longitude": 10.7461
  },
  "to": {
    "latitude": 59.9139,
    "longitude": 10.7522
  }
}
```

**[Åpne i GraphQL Explorer](https://api.entur.io/graphql-explorer/journey-planner-v3?query=query%20driveDistance%28%24from%3A%20InputCoordinates%21%2C%20%24to%3A%20InputCoordinates%21%29%20%7B%0A%20%20%20%20trip%28%0A%20%20%20%20%20%20%20%20from%3A%20%7B%20coordinates%3A%20%24from%20%7D%0A%20%20%20%20%20%20%20%20to%3A%20%7B%20coordinates%3A%20%24to%20%7D%0A%20%20%20%20%20%20%20%20modes%3A%20%7B%20directMode%3A%20car%2C%20transportModes%3A%20%5B%5D%20%7D%0A%20%20%20%20%29%20%7B%0A%20%20%20%20%20%20%20%20tripPatterns%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20duration%0A%20%20%20%20%20%20%20%20%20%20%20%20streetDistance%0A%20%20%20%20%20%20%20%20%20%20%20%20legs%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20expectedStartTime%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20expectedEndTime%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20mode%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20distance%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20line%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20id%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20publicCode%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%7D%0A%7D&operationName=driveDistance&variables=%7B%22from%22%3A%7B%22latitude%22%3A59.9127%2C%22longitude%22%3A10.7461%7D%2C%22to%22%3A%7B%22latitude%22%3A59.9139%2C%22longitude%22%3A10.7522%7D%7D)**

---

## `QuayEstimatedCalls`

**Kildefil:** [`tavla/src/graphql/queries/quayEstimatedCalls.graphql`](../tavla/src/graphql/queries/quayEstimatedCalls.graphql)

**Beskrivelse:** Henter estimerte avganger eller ankomster for en perrong innenfor et fast tidsvindu på 30 dager. Brukes til å bygge linje-/destinasjonsfiltre. `numberOfDepartures` er et tak på rå avganger hentet før `numberOfDeparturesPerLineAndDestinationDisplay` deduplikerer, og avgjør derfor i praksis hvor langt fram i tid spørringen rekker. Med `arrivalDeparture`-variabelen (`departures` som standard, eller `arrivals`) kan man hente linjer basert på ankomster i stedet for avganger — brukes for ankomsttavler.

**Fragmenter:** ingen

**Eksempelvariabler:**
```json
{
  "quayId": "NSR:Quay:107371",
  "arrivalDeparture": "departures"
}
```

**[Åpne i GraphQL Explorer](https://api.entur.io/graphql-explorer/journey-planner-v3?query=query%20QuayEstimatedCalls%28%0A%20%20%20%20%24quayId%3A%20String%21%0A%20%20%20%20%24arrivalDeparture%3A%20ArrivalDeparture%20%3D%20departures%0A%29%20%7B%0A%20%20%20%20quay%28id%3A%20%24quayId%29%20%7B%0A%20%20%20%20%20%20%20%20estimatedCalls%28%0A%20%20%20%20%20%20%20%20%20%20%20%20numberOfDepartures%3A%201000%0A%20%20%20%20%20%20%20%20%20%20%20%20numberOfDeparturesPerLineAndDestinationDisplay%3A%201%0A%20%20%20%20%20%20%20%20%20%20%20%20timeRange%3A%202592000%0A%20%20%20%20%20%20%20%20%20%20%20%20includeCancelledTrips%3A%20true%0A%20%20%20%20%20%20%20%20%20%20%20%20arrivalDeparture%3A%20%24arrivalDeparture%0A%20%20%20%20%20%20%20%20%29%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20destinationDisplay%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20frontText%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%20%20%20%20serviceJourney%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20line%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20id%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%7D%0A%7D&operationName=QuayEstimatedCalls&variables=%7B%22quayId%22%3A%22NSR%3AQuay%3A107371%22%2C%22arrivalDeparture%22%3A%22departures%22%7D)**

---

## `StopPlacesHaveDepartures`

**Kildefil:** [`tavla/src/graphql/queries/stopPlacesDepartures.graphql`](../tavla/src/graphql/queries/stopPlacesDepartures.graphql)

**Beskrivelse:** Sjekker om en liste med stoppesteder har avganger (transportmodi). Brukes til å filtrere tomme stopplasser i søk.

**Fragmenter:** ingen

**Eksempelvariabler:**
```json
{
  "ids": [
    "NSR:StopPlace:59872",
    "NSR:StopPlace:6013"
  ]
}
```

**[Åpne i GraphQL Explorer](https://api.entur.io/graphql-explorer/journey-planner-v3?query=query%20StopPlacesHaveDepartures%28%24ids%3A%20%5BString%5D%29%20%7B%0A%20%20%20%20stopPlaces%28ids%3A%20%24ids%29%20%7B%0A%20%20%20%20%20%20%20%20id%0A%20%20%20%20%20%20%20%20quays%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20lines%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20transportMode%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20transportSubmode%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%7D%0A%7D&operationName=StopPlacesHaveDepartures&variables=%7B%22ids%22%3A%5B%22NSR%3AStopPlace%3A59872%22%2C%22NSR%3AStopPlace%3A6013%22%5D%7D)**

---

## `stopPlaceCoordinates`

**Kildefil:** [`tavla/src/graphql/queries/stopPlaceCoordinate.graphql`](../tavla/src/graphql/queries/stopPlaceCoordinate.graphql)

**Beskrivelse:** Henter geografiske koordinater for et stoppested. Brukes til kartvisning.

**Fragmenter:** ingen

**Eksempelvariabler:**
```json
{
  "id": "NSR:StopPlace:59872"
}
```

**[Åpne i GraphQL Explorer](https://api.entur.io/graphql-explorer/journey-planner-v3?query=query%20stopPlaceCoordinates%28%24id%3A%20String%21%29%20%7B%0A%20%20%20%20stopPlace%28id%3A%20%24id%29%20%7B%0A%20%20%20%20%20%20%20%20id%0A%20%20%20%20%20%20%20%20longitude%0A%20%20%20%20%20%20%20%20latitude%0A%20%20%20%20%7D%0A%7D&operationName=stopPlaceCoordinates&variables=%7B%22id%22%3A%22NSR%3AStopPlace%3A59872%22%7D)**

---

## Fragmentoversikt

| Fragment | Type | Avhenger av | Brukes i |
|----------|------|-------------|----------|
| `lines` | `Quay` | — | `stopPlaceQuays` |
| `quay` | `Quay` | `lines` | `stopPlaceQuays` |

## Fragmentfiler

- [`tavla/src/graphql/fragments/lines.graphql`](../tavla/src/graphql/fragments/lines.graphql)
- [`tavla/src/graphql/fragments/quay.graphql`](../tavla/src/graphql/fragments/quay.graphql)
