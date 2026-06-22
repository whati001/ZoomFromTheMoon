## ADDED Requirements

### Requirement: Interactive map for location selection

The system SHALL display an interactive OpenStreetMap below the address input
field on the test form. The user SHALL be able to select a target location by
clicking a point on the map, which places a single marker at that point.

#### Scenario: User clicks the map to select a point

- **WHEN** the user clicks a point on the map
- **THEN** a marker is placed at the clicked point (replacing any prior marker)
- **AND** the selected location is set to the clicked point's latitude/longitude

#### Scenario: User clicks a second point

- **WHEN** a marker already exists and the user clicks a different point
- **THEN** the marker moves to the new point
- **AND** the selected location updates to the new latitude/longitude

### Requirement: Address and map stay in sync

The system SHALL keep the free-form address input and the map consistent so the
user has a single, unambiguous selected location.

#### Scenario: Address geocoded successfully

- **WHEN** the user submits a free-form address and it is geocoded successfully
- **THEN** the map recenters on the geocoded coordinates
- **AND** the marker is placed at the geocoded coordinates

### Requirement: Generation accepts coordinates or an address

The `/generate` endpoint SHALL accept either a free-form `address` string or an
explicit `lat`/`lng` coordinate pair. When coordinates are provided, the system
SHALL use them directly and SHALL NOT perform forward geocoding.

#### Scenario: Request with coordinates

- **WHEN** a request to `/generate` includes valid numeric `lat` and `lng`
- **THEN** the system uses those coordinates as the target location
- **AND** no forward geocoding is performed
- **AND** a display name is resolved via reverse geocoding for the result label

#### Scenario: Request with an address only

- **WHEN** a request to `/generate` includes a non-empty `address` and no coordinates
- **THEN** the system forward-geocodes the address to coordinates as before

#### Scenario: Request with neither address nor coordinates

- **WHEN** a request to `/generate` includes neither a non-empty `address` nor valid coordinates
- **THEN** the system responds with a 400 error indicating a location is required

### Requirement: Submit uses the map selection when present

When the user has selected a point on the map, submitting the form SHALL send
those coordinates to `/generate` so the rendered zoom targets the exact selected
point.

#### Scenario: Map point selected and form submitted

- **WHEN** the user has placed a marker on the map and submits the form
- **THEN** the request sends the marker's latitude/longitude to `/generate`
