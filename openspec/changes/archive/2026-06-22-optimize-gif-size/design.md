## Context

`public/capture.js` captures the zoom by stepping the MapLibre camera one frame
at a time, waiting for tiles to load and a settle delay on each frame, sampling
it from the screen-capture stream into an in-memory `ImageData` buffer, then
encoding with `gif.js`. Current `cfg`: `gifWidth 640`, `fps 24`, `durationSec 6`
(= 144 frames), `gif.js` `quality 10` with the default **per-frame palette** and
full dither. That yields multi-MB GIFs and slow runs. Two cost drivers:

- **File size**: 144 frames × 640px, each with its own 256-color local color
  table and full Floyd-Steinberg dither (dither adds high-frequency noise that
  compresses poorly).
- **Time**: each of the 144 frames waits for `map.once('idle')` + `settleMs`, and
  the encoder quantizes each frame independently.

Both scale with frame count, so cutting frames helps size *and* speed at once.

## Goals / Non-Goals

**Goals:**
- Default GIFs around 1-2 MB.
- Noticeably faster generation (roughly ~2x) at the default settings.
- Keep every lever in `cfg` so size/quality can be retuned.

**Non-Goals:**
- Changing the capture mechanism (still getDisplayMedia stepped capture).
- Swapping the encoder (stay on the vendored `gif.js`).
- Per-run automatic size targeting / re-encode loops (config defaults are enough).

## Decisions

**Cut the frame budget: 480px / 15fps / 5s (~75 frames).**
Frame count is the dominant factor for both size and time. Halving fps (24→15)
and trimming duration (6→5s) drops 144→75 frames; narrowing 640→480px cuts pixels
per frame to ~56%. Together this is the bulk of the size and speed win.
- _Alternative considered:_ keep 24fps and rely only on palette/dither — smaller
  gain and still slow (frame count unchanged).

**Single global palette (`gif.js` `globalPalette: true`).**
gif.js defaults to a fresh 256-color palette per frame, writing a local color
table into every frame. One global palette removes those tables and lets the
quantizer run once, shrinking the file and speeding encoding. The imagery is a
consistent satellite/hybrid look, so one palette across frames holds up well.
- _Alternative considered:_ ffmpeg-style two-pass palettegen — not available in
  the browser; `globalPalette` is the gif.js equivalent.

**Lighter dither (Atkinson) instead of full Floyd-Steinberg.**
Dithering adds noise that hurts LZW compression. Atkinson touches fewer pixels
than Floyd-Steinberg, so it dithers gradients (e.g. the sky) enough to avoid hard
banding while keeping frames more compressible. Dither stays configurable
(including `false` for the smallest files).

**Skip per-frame tile/settle waits; settle only the final frame.**
The single largest time cost is `await map.once('idle')` + `settleMs` on every
frame. During a fast space→target zoom, partially-loaded tiles are not noticeable
(MapLibre upsamples lower-zoom tiles to fill the view), so intermediate frames are
sampled immediately after a paint (a double `requestAnimationFrame`) with no idle
or settle wait. Only the **final** full-zoom frame keeps the `idle` + settle wait
so the resting shot is fully loaded and sharp. Capture speed and GIF playback
speed are independent — frames are sampled as fast as the map paints, while the
encoder still spaces them at `1000/fps` — so removing the waits shortens
generation without changing playback.
- _Optional end hold:_ repeat the final settled frame a few times (config
  `endHoldFrames`) so the GIF rests on the destination; duplicated frames cost
  almost nothing under the global palette.
- _Alternative considered:_ a real-time `flyTo` recorded at wall-clock fps —
  simpler pacing but couples capture time to playback length and is at the mercy
  of tile-load stalls mid-flight; stepped capture keeps the motion deterministic.

**Keep `quality` as-is (10) but configurable.**
gif.js `quality` is the NeuQuant sampling factor (higher = faster, coarser). With
a global palette the encode is already much faster; keep `10` for color fidelity
and expose it. New `cfg` keys: `gifWidth`, `fps`, `durationSec`, plus encoder
options `globalPalette`, `dither`, `quality`.

## Risks / Trade-offs

- **Choppier motion at 15fps / shorter pan** → Acceptable per the chosen
  "balanced" preset; fps/duration remain tunable.
- **Global palette banding when a scene's colors shift a lot during the zoom**
  (space-blue → green/brown ground) → Atkinson dither mitigates; if visible, fall
  back to per-frame palette or raise colors. Document the trade-off.
- **Size still scene-dependent** → 1-2 MB is a target, not a guarantee; busy,
  colorful end frames are larger. Width/fps are the dials to pull if a specific
  scene overshoots.
- **Smaller 480px output** → Less detail; matches the "practical to share" goal.

## Open Questions

- Whether to also drop `settleMs` slightly now that there are fewer frames
  (further speed-up) — leave as-is unless capture looks unsettled; revisit during
  apply.
