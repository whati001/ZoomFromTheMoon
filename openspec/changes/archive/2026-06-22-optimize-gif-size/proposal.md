## Why

The generated GIF is large (multiple MB) and generation is slow. The size comes
from encoding many high-resolution frames (640px wide, 24fps × 6s = 144 frames)
where gif.js builds a **separate 256-color palette per frame** (local color
tables) and dithers every frame. The slowness comes from the same frame count:
the capture loop waits for tiles + settles on each of the 144 frames, and the
encoder quantizes each one. The user wants the GIF to land around **1-2 MB** and
generation to be noticeably faster.

## What Changes

- Reduce the frame budget: default to **~480px wide, 15fps, 5s (~75 frames)**
  instead of 640px / 24fps / 6s (144 frames). Fewer frames shrink both file size
  and generation time (fewer per-frame tile waits and quantizations).
- Encode with a **single global palette** (`gif.js` `globalPalette`) instead of a
  per-frame palette, which removes per-frame local color tables — a large size
  reduction and faster encoding.
- Use a **lighter dither** (Atkinson) rather than full Floyd-Steinberg, trading a
  little gradient smoothness for smaller, more compressible frames.
- **Stop waiting for tiles on every frame.** Capture intermediate zoom frames
  immediately after the map paints (no `idle`/settle wait); wait for tiles to
  fully load and settle only on the **final full-zoom frame** so the resting shot
  is sharp. This removes ~75 per-frame tile waits — the largest time cost.
- Keep all of these as **tunable config** so quality vs. size can be retuned, and
  document the knobs.

## Capabilities

### New Capabilities
<!-- None. This refines the existing GIF encoding behavior. -->

### Modified Capabilities
- `client-side-rendering`: the in-browser GIF encoding produces an optimized
  output (global palette, reduced frame budget, lighter dither) targeting ~1-2 MB,
  and the capture skips per-frame tile waits (settling only the final frame) for
  faster generation.

## Impact

- `public/capture.js`: update `cfg` defaults (gifWidth, fps, durationSec) and the
  `gif.js` options (`globalPalette`, `dither`, quality); change the capture loop
  to skip per-frame `idle`/settle waits and settle only the final frame; no API
  change to `captureGif`.
- `README.md`: note the new defaults and the size/speed tunables.
- No backend, no new dependency (gif.js already supports `globalPalette` and the
  Atkinson dither kernel).
