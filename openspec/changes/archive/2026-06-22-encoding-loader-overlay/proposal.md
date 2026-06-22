## Why

After the screen recording stops, the GIF still has to be encoded, which takes a
few seconds. During that time the full-bleed capture stage stays on screen frozen
on the last frame, and the only feedback ("Encoding GIF… NN%") is written to
`#status`, which is *behind* that overlay and therefore invisible. So the app
looks stuck right when it's doing the slow work. The user wants a clear loading
indicator during this phase.

## What Changes

- Show a **loading overlay with a spinner** during the encode phase — i.e. after
  the recording finishes, while the GIF is being built.
- The overlay covers the frozen capture stage (so it reads as "processing", not
  "stuck") and shows a short label plus the encode progress.
- Remove the overlay when the GIF is ready (or if generation fails).

## Capabilities

### New Capabilities
<!-- None. This refines the existing rendering UX. -->

### Modified Capabilities
- `client-side-rendering`: while the GIF is being encoded (after recording stops),
  the system shows a loading overlay with a spinner, and removes it when encoding
  completes or the run fails.

## Impact

- `public/index.html`: add a hidden full-screen loader overlay (spinner + text)
  and its CSS (spin keyframes), layered above the capture stage.
- `public/capture.js`: reveal the loader right before encoding starts, update its
  text with encode progress, and hide it in `cleanup` (covers both success and
  failure paths).
- No backend, no new dependency (CSS spinner).
