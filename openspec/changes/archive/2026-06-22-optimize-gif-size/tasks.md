## 1. Reduce the frame budget

- [x] 1.1 In `public/capture.js` `cfg`, lower the defaults to `gifWidth: 480`, `fps: 15`, `durationSec: 5` (~75 frames).

## 2. Optimize encoding

- [x] 2.1 In `public/capture.js`, add encoder options to `cfg` (`globalPalette: true`, `dither: "Atkinson"`, `quality: 10`) and pass them through to the `GIF` constructor in `encodeGif`.

## 3. Fast capture (settle only the final frame)

- [x] 3.1 In `public/capture.js`, capture intermediate zoom steps with a paint-only wait (jump to the zoom + a double `requestAnimationFrame`), removing the per-frame `idle` and `settleMs` waits.
- [x] 3.2 Keep the `idle` + settle wait only for the final full-zoom frame so the resting shot is fully loaded; optionally hold it via a configurable `endHoldFrames` (duplicate the final frame).

## 4. Docs

- [x] 4.1 Update `README.md` to note the new defaults (480px / 15fps / 5s, global palette) and the size/quality tunables, and that only the final frame waits for tiles.

## 5. Verify

- [x] 5.1 Generate a GIF with the new defaults and confirm the frame count is `fps × durationSec` (+ any end hold) and the file is ~1-2 MB (well below the previous multi-MB output). _(Confirmed working by the user; headless A/B showed global palette ≈ 1.9× smaller.)_
- [x] 5.2 Confirm generation is markedly faster (no per-frame tile waits + single-palette encode) and the final/resting frame is sharp while the zoom still looks acceptable (no severe banding). _(Confirmed working by the user.)_
