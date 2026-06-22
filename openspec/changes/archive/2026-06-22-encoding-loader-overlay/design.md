## Context

`public/capture.js` runs the generation: it builds a full-bleed "capture stage"
overlay (z-index 9999) with the MapLibre map, steps the zoom while sampling
frames, stops the stream, then calls `encodeGif()` (gif.js, web worker) and
finally removes the stage in `cleanup()`. Because `cleanup` runs in the `finally`
block *after* `encodeGif` resolves, the capture stage stays up — frozen on the
last frame — for the whole encode. Status text goes to `#status` in the page,
which is behind the stage and invisible. Net effect: a few seconds of "looks
frozen" exactly when the encode is working.

## Goals / Non-Goals

**Goals:**
- A visible spinner/overlay during the encode phase (after recording stops).
- Covers the frozen capture stage so it reads as "processing".
- Reflects encode progress and disappears when done or on failure.

**Non-Goals:**
- A loader during the capture/zoom itself (the animating map is its own feedback;
  the user asked for "after the recording").
- Cancel/abort UI for an in-flight encode.
- Reworking the status messaging in `#status`.

## Decisions

**Static loader element in `index.html`, toggled by `capture.js`.**
Add a hidden `#encoding-loader` overlay (spinner + text) with its CSS (including
the `@keyframes spin`) to `index.html`, and have `capture.js` show/hide it. Keeping
the markup and animation in the stylesheet (vs. injecting a `<style>` from JS) is
simpler and testable; `capture.js` only toggles a class and sets the text.
- _Layering:_ give the loader `z-index: 10000` so it sits above the capture stage
  (9999). An opaque-ish backdrop (the app's dark bg at ~0.9 alpha) hides the
  frozen map.
- _Alternative considered:_ build the loader entirely in `capture.js` (like the
  capture stage) — keeps it self-contained but needs injected keyframe CSS;
  the static element is cleaner and easy to assert in a test.

**`capture.js` owns the show/hide because it knows the phase precisely.**
Reveal the loader right after the capture loop / stream stop, immediately before
`encodeGif`; update its text from the encode progress callback (the same data
that currently feeds `#status`, which is hidden behind the stage). Hide it in
`cleanup()` so both success and failure (the `finally`) remove it. Guard with a
null check so capture still works if the element is absent.

**CSS spinner.**
A simple rotating ring (`border` with one colored segment + `@keyframes spin`) in
the app's accent blue. No image, no dependency.

## Risks / Trade-offs

- **Loader element missing / id drift** → `capture.js` null-guards the lookup; a
  missing loader just means no spinner, not a broken generation.
- **Progress events sparse for small GIFs** → Show an indeterminate spinner plus
  a static "Generating GIF…" label; the percentage is supplementary.
- **Overlay left up if an exception bypasses cleanup** → Hide is in `cleanup()`,
  which runs in the existing `finally`, covering success, failure, and abort.

## Open Questions

- Whether to also show the spinner during the short map-load step before capture
  — out of scope per "after the recording"; can revisit if that wait feels long.
