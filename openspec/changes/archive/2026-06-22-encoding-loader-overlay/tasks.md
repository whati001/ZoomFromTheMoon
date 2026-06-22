## 1. Loader markup & styles

- [x] 1.1 In `public/index.html`, add a hidden full-screen `#encoding-loader` overlay (a spinner element + a text line, e.g. `#encoding-text`), layered above the capture stage (`z-index: 10000`).
- [x] 1.2 Add the loader CSS to `index.html`: an opaque-ish dark backdrop, centered layout, a CSS-only spinner with `@keyframes spin` in the accent blue, and a `.hidden` rule.

## 2. Drive the loader from capture

- [x] 2.1 In `public/capture.js`, reveal `#encoding-loader` right before `encodeGif` (after the stream stops), with an initial "Generating GIF…" label; null-guard the lookup.
- [x] 2.2 Update the loader text from the encode progress (the same data that feeds `#status`).
- [x] 2.3 Hide the loader in `cleanup()` so it is removed on success, failure, and abort.

## 3. Verify

- [x] 3.1 Confirm the spinner overlay appears during encoding (after the recording stops) and is removed once the GIF is ready. _(Confirmed working by the user.)_
- [x] 3.2 Confirm the overlay covers the frozen capture stage and that a failed/aborted run also removes it. _(Confirmed working by the user.)_
