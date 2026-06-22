## MODIFIED Requirements

### Requirement: Interactive map for location selection

The system SHALL display an interactive map showing satellite imagery with road
and place-label overlays in the location selector. The user SHALL be able to set
the target location by clicking a point on the map, which places a single marker
at that point, and SHALL be able to fine-tune the target by dragging the marker.
The marker's position is the single source of truth for the selected location.

#### Scenario: Map shows satellite imagery with overlays

- **WHEN** the location selector is displayed
- **THEN** the map renders satellite imagery with road and place-label overlays
- **AND** the required imagery attribution is shown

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

## ADDED Requirements

### Requirement: Selection includes the current map zoom

The current zoom level of the selection map SHALL be part of the confirmed
selection and SHALL be provided to generation so the rendered zoom can end where
the user framed the location.

#### Scenario: Zoom carried into generation

- **WHEN** the user adjusts the selection map's zoom and then activates Generate
- **THEN** the selection map's current zoom is passed to generation as the
  intended end zoom
