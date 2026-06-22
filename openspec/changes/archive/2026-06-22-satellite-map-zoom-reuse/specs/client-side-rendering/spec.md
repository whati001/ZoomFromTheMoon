## ADDED Requirements

### Requirement: Capture imagery matches the selection map

The capture map SHALL render the same imagery as the selection map — a satellite
base with road and place-label overlays — so the generated GIF matches the
preview the user confirmed.

#### Scenario: Generated GIF matches the preview imagery

- **WHEN** a generation run renders the zoom
- **THEN** the captured map shows the same satellite + roads + labels imagery as
  the selection map

## MODIFIED Requirements

### Requirement: Animated zoom capture

While the capture stream is active, the system SHALL animate the map from a
far-out (space-like) view to the target location and record frames from the
stream over the duration of the animation. The animation's end zoom SHALL be
taken from the caller-provided selection zoom when one is given, clamped to a
range where the imagery stays sharp; otherwise the configured default end zoom
SHALL be used.

#### Scenario: Zoom is recorded

- **WHEN** capture is active
- **THEN** the map animates from the far-out view to the target location
- **AND** frames are captured across the animation

#### Scenario: End zoom follows the selection

- **WHEN** a selection zoom is provided for a generation run
- **THEN** the animation ends at that zoom, clamped to the sharp imagery range

#### Scenario: End zoom falls back to the default

- **WHEN** no selection zoom is provided
- **THEN** the animation ends at the configured default end zoom
