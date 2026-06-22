## ADDED Requirements

### Requirement: Location selector with address and coordinate fields

The location selector SHALL provide a free-form address field and editable
latitude and longitude fields, together with a "Show on map" control that
renders the typed location onto the map. The control SHALL be activatable by an
explicit button and by pressing Enter in the address field.

#### Scenario: Show on map renders a typed address

- **WHEN** the user enters an address and activates "Show on map"
- **THEN** the address is forward-geocoded
- **AND** a marker is placed at the result and the map recenters on it
- **AND** the latitude and longitude fields are filled with the result coordinates

#### Scenario: Entering coordinates places the marker

- **WHEN** the user enters or edits valid latitude and longitude values and
  applies them
- **THEN** the marker is placed at those coordinates and the map recenters on it

### Requirement: Generate is gated on a confirmed location

The Generate action SHALL be available only once a location has been pinned on
the map. Generating SHALL use the confirmed marker coordinates directly and
SHALL NOT perform geocoding at generate time.

#### Scenario: Generate unavailable without a selection

- **WHEN** no location has been pinned on the map
- **THEN** the Generate action is not available

#### Scenario: Generate uses the confirmed marker

- **WHEN** a location is pinned and the user activates Generate
- **THEN** generation targets the marker's latitude and longitude
- **AND** no forward geocoding is performed at generate time

## MODIFIED Requirements

### Requirement: Interactive map for location selection

The system SHALL display an interactive OpenStreetMap in the location selector.
The user SHALL be able to set the target location by clicking a point on the
map, which places a single marker at that point, and SHALL be able to fine-tune
the target by dragging the marker. The marker's position is the single source of
truth for the selected location.

#### Scenario: User clicks the map to select a point

- **WHEN** the user clicks a point on the map
- **THEN** a marker is placed at the clicked point (replacing any prior marker)
- **AND** the selected location is set to the clicked point's latitude/longitude

#### Scenario: User clicks a second point

- **WHEN** a marker already exists and the user clicks a different point
- **THEN** the marker moves to the new point
- **AND** the selected location updates to the new latitude/longitude

#### Scenario: User drags the marker to adjust

- **WHEN** the user drags the existing marker to a new point
- **THEN** the selected location updates to the marker's new latitude/longitude
- **AND** the latitude and longitude fields update to match

### Requirement: Address and map stay in sync

The system SHALL keep the address field, the latitude/longitude fields, and the
map marker consistent so the user has a single, unambiguous selected location.

#### Scenario: Geocoded result fills the fields

- **WHEN** a "Show on map" geocode succeeds
- **THEN** the map recenters and the marker is placed at the geocoded coordinates
- **AND** the latitude and longitude fields are updated to those coordinates

#### Scenario: Marker move updates the fields

- **WHEN** the marker is moved by clicking or dragging on the map
- **THEN** the latitude and longitude fields update to the marker's position

## REMOVED Requirements

### Requirement: Generation accepts coordinates or an address

**Reason**: The server-side `/generate` endpoint was removed in the
client-side-capture change; generation now runs entirely in the browser.
**Migration**: Location resolution and generation are covered by the
`client-side-rendering` capability (browser-side geocoding and capture). The
selector confirms a location before generation; no endpoint accepts the input.

### Requirement: Submit uses the map selection when present

**Reason**: There is no longer a form submit to a `/generate` endpoint; the
verify-then-generate flow uses the confirmed marker directly in the browser.
**Migration**: See the new "Generate is gated on a confirmed location"
requirement, which targets the marker coordinates client-side.
