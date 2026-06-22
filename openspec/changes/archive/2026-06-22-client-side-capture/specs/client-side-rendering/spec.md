## ADDED Requirements

### Requirement: Browser-only generation pipeline

The system SHALL produce the zoom GIF entirely in the browser without any
backend request to a generation endpoint. The system SHALL NOT depend on a
server-side render or encode step.

#### Scenario: Generation runs without a backend

- **WHEN** the user triggers generation from the landing page
- **THEN** location resolution, the zoom animation, frame capture, and GIF
  encoding all run in the browser
- **AND** no request is made to a server-side generation endpoint

### Requirement: Client-side geocoding

The system SHALL resolve the target location in the browser. When the user
submits a free-form address, the system SHALL forward-geocode it via Nominatim.
When the user picks a map point, the system SHALL use those coordinates directly
and SHALL reverse-geocode them via Nominatim for a display label. The system
SHALL honor Nominatim's rate-limit (at most one request per second) and send an
identifying User-Agent-compatible request.

#### Scenario: Address resolved client-side

- **WHEN** the user submits a non-empty address
- **THEN** the browser forward-geocodes it to coordinates
- **AND** the resolved display name is shown to the user

#### Scenario: Map point resolved client-side

- **WHEN** the user has selected a point on the map
- **THEN** the browser uses those coordinates as the target without forward
  geocoding
- **AND** reverse-geocodes them to obtain a display label

### Requirement: Full-bleed capture view

The system SHALL provide a dedicated capture view in which the MapLibre map
fills the entire viewport with no form, hints, or visible map controls, so that
captured frames contain only the map. The landing-page selection UI SHALL NOT be
visible during capture.

#### Scenario: Capture view shows only the map

- **WHEN** the capture view is active for a generation run
- **THEN** the map fills the viewport
- **AND** no landing-page form, hint text, or interactive controls are visible
  in the captured area

### Requirement: Screen capture via getDisplayMedia

The system SHALL obtain a screen capture stream using `getDisplayMedia`,
expressing a preference for the current tab. If the user denies the capture
permission or no stream is obtained, the system SHALL abort generation and
inform the user instead of producing a GIF.

#### Scenario: User grants capture permission

- **WHEN** the user starts generation and grants the screen-capture prompt
- **THEN** the system receives a media stream and proceeds to record the zoom

#### Scenario: User denies capture permission

- **WHEN** the user denies the screen-capture prompt or cancels it
- **THEN** generation is aborted
- **AND** the user is informed that screen capture is required

### Requirement: Animated zoom capture

While the capture stream is active, the system SHALL animate the map from a
far-out (space-like) view to the target location and record frames from the
stream over the duration of the animation.

#### Scenario: Zoom is recorded

- **WHEN** capture is active
- **THEN** the map animates from the far-out view to the target location
- **AND** frames are captured across the animation

### Requirement: In-memory frame buffering and cleanup

The system SHALL buffer captured frames in memory (not in `localStorage`) for
the duration of a single generation run, and SHALL release the buffered frames
after the GIF has been produced or the run is aborted.

#### Scenario: Frames cleared after encoding

- **WHEN** the GIF has been encoded
- **THEN** the buffered frames are released from memory

#### Scenario: Frames cleared on abort

- **WHEN** a generation run is aborted before completion
- **THEN** any buffered frames are released from memory

### Requirement: In-browser GIF encoding and download

The system SHALL encode the buffered frames into a GIF in the browser without
ffmpeg, and SHALL make the resulting GIF available to the user for download or
viewing.

#### Scenario: GIF produced and offered

- **WHEN** frame capture has completed
- **THEN** the system encodes the frames into a GIF in the browser
- **AND** offers the resulting GIF to the user for viewing or download
