## ADDED Requirements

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
