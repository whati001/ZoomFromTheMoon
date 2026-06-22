# client-side-rendering Specification

## Purpose
TBD - created by archiving change client-side-capture. Update Purpose after archive.
## Requirements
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

### Requirement: Capture imagery matches the selection map

The capture map SHALL render the same imagery as the selection map — a satellite
base with road and place-label overlays — so the generated GIF matches the
preview the user confirmed.

#### Scenario: Generated GIF matches the preview imagery

- **WHEN** a generation run renders the zoom
- **THEN** the captured map shows the same satellite + roads + labels imagery as
  the selection map

### Requirement: Optimized GIF output

The system SHALL encode the GIF using a single global color palette (rather than
a separate palette per frame) and a bounded frame budget so the output stays
small — targeting roughly 1-2 MB — and generation stays fast. The output size,
frame rate, duration, and dither SHALL be configurable.

#### Scenario: Single global palette

- **WHEN** the GIF is encoded
- **THEN** all frames share one global color palette
- **AND** no per-frame local color tables are written

#### Scenario: Bounded frame budget

- **WHEN** a generation runs with the default settings
- **THEN** the number of encoded frames equals the configured frame rate times
  the configured duration
- **AND** that frame budget is smaller than the previous default

#### Scenario: Output stays within the size target

- **WHEN** a GIF is generated with the default settings
- **THEN** the resulting file is small enough to be practical to share
  (targeting roughly 1-2 MB)

#### Scenario: Tunable size and speed

- **WHEN** the configured width, frame rate, or duration is changed
- **THEN** the output file size and the generation time change accordingly

### Requirement: Fast zoom capture without per-frame tile waits

The system SHALL capture intermediate zoom frames without waiting for tiles to
fully load, and SHALL wait for tiles to load and settle only on the final
full-zoom frame so the resting frame is complete and sharp.

#### Scenario: Intermediate frames are not tile-gated

- **WHEN** the system captures a non-final zoom step
- **THEN** the frame is sampled after the map paints
- **AND** the system does not wait for all tiles of that step to load

#### Scenario: Final frame is fully settled

- **WHEN** the system captures the final full-zoom frame
- **THEN** it waits for tiles to load and settle before sampling
- **AND** the resting frame is complete and sharp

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

### Requirement: Progress indication during encoding

The system SHALL display a loading overlay with a spinner while the GIF is being
encoded (after the screen recording has stopped), so the user can see that
generation is in progress. The system SHALL remove the overlay once the GIF is
ready or the generation run fails.

#### Scenario: Loader shown while encoding

- **WHEN** frame capture has finished and the GIF is being encoded
- **THEN** a loading overlay with a spinner is shown over the capture view

#### Scenario: Loader removed when finished

- **WHEN** encoding completes and the GIF is ready
- **THEN** the loading overlay is removed

#### Scenario: Loader removed on failure

- **WHEN** the generation run fails or is aborted during encoding
- **THEN** the loading overlay is removed

