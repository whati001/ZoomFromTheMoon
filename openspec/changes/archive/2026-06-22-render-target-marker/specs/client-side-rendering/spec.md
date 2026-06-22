## ADDED Requirements

### Requirement: Target marker in the rendered output

The system SHALL display a marker at the target location in the rendered GIF,
styled to match the selection map's marker. The marker SHALL appear at the end of
the zoom — on the final, settled frame and any held end frames — and SHALL NOT be
shown during the early/space portion of the zoom.

#### Scenario: Marker shown on the final frame

- **WHEN** the final full-zoom frame (and any held end frames) are captured
- **THEN** a marker is shown at the target location
- **AND** its style matches the selection map's marker

#### Scenario: Early zoom stays clean

- **WHEN** an intermediate (non-final) zoom frame is captured
- **THEN** no target marker is shown
