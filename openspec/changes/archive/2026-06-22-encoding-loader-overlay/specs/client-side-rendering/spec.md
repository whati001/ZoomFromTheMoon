## ADDED Requirements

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
