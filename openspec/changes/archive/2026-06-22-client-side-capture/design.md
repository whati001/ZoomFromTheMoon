## Context

The current app is a Node/Express service that geocodes via Nominatim, drives a
headless Puppeteer browser to render a MapLibre globe-to-address zoom, and uses
ffmpeg to encode a GIF + MP4. Modern browsers can do all of this locally:
MapLibre already runs client-side, `getDisplayMedia` can record the tab, and
`gif.js` can encode a GIF in a web worker. This change removes the backend and
moves the entire pipeline into the browser. Selection (address field + clickable
Leaflet map) stays as built in `add-map-location-picker`.

Hard constraint surfaced by research: `getDisplayMedia` records the **whole tab
viewport**, so anything on screen during capture lands in the GIF. The
`preferCurrentTab` option only makes the current tab the prominent pick; the
user still confirms via the browser picker, and current-tab capture is
Chromium-only (Chrome/Edge/Opera).

## Goals / Non-Goals

**Goals:**
- Run the full pipeline — selection, geocode, zoom, capture, encode — in the
  browser with no backend generation endpoint.
- Produce a clean GIF that contains only the map, not the landing-page chrome.
- Keep the existing address + map selection UX.
- Drop the Puppeteer and ffmpeg dependencies.

**Non-Goals:**
- MP4 output. Scope is GIF only (ffmpeg removed); MP4 can be revisited later.
- Cross-browser parity. The `getDisplayMedia` current-tab path targets
  Chromium browsers; Firefox/Safari are best-effort.
- A build step or SPA framework. Stay with plain static HTML/CSS/JS.
- Persisting GIFs or selections server-side.

## Decisions

**Capture the map via a dedicated full-bleed capture view.**
Because `getDisplayMedia` records the entire tab, the GIF must be made while only
the map is on screen. We render the zoom in a capture view where the MapLibre
canvas fills the viewport with no form/hints/controls. This is the "intermediate
page" the research question asked about — and yes, it is necessary.
- _Alternatives considered:_ (a) Hide the form via CSS on the landing page and
  capture in place — fragile; scrollbars, residual chrome, and layout shifts
  leak into the frame. (b) A separate `capture.html` route — clean isolation but
  a second document to pass state to. (c) A capture *mode* on the same document
  that swaps the DOM to a full-bleed map overlay — keeps state in one place and
  avoids cross-document handoff. **Chosen: capture mode / full-bleed overlay on
  one document** (a separate `capture.html` remains an acceptable variant if
  state handoff via query params/sessionStorage is preferred during apply).

**`getDisplayMedia` with current-tab preference, per the user's request.**
Request `getDisplayMedia({ video: { displaySurface: 'browser' }, preferCurrentTab: true })`,
then record the stream. Frames are obtained by drawing the stream's video onto a
2D canvas at the target FPS (`requestAnimationFrame`/timer + `drawImage`), each
draw becoming one GIF frame. We stop the stream's tracks when done.
- _Alternative considered and explicitly deferred:_ capturing the MapLibre WebGL
  canvas directly (`preserveDrawingBuffer: true` + per-frame `toDataURL`/
  `readPixels`, or `canvas.captureStream()`). This needs **no permission prompt**
  and guarantees no chrome in the frame, which is strictly cleaner. The user
  asked specifically for `getDisplayMedia`, so that is the primary path; the
  canvas-capture approach is noted as a fallback/upgrade if the capture UX proves
  awkward.

**Buffer frames in memory, not `localStorage`.**
The user asked whether `localStorage` works: no. It caps around 5 MB and stores
strings only; 6 s × 24 fps at video resolution is hundreds of MB of pixel data.
Hold frames as an in-memory array (canvas snapshots / `ImageData` / `ImageBitmap`)
for the single run, feed them to the encoder, then drop the references so they
are garbage-collected. If memory pressure becomes a problem, IndexedDB (blobs)
is the fallback, not `localStorage`. We also keep frame count modest (configurable
fps × duration) to bound memory.

**Encode GIF in-browser with `gif.js`.**
`gif.js` runs the quantize/encode work in a web worker and emits a GIF Blob via
its `finished` event; we turn the Blob into an object URL for preview + download.
This replaces ffmpeg. The worker script is loaded alongside the library (CDN or
vendored in `public/`).
- _Alternatives considered:_ `gifenc` (faster, lower-level, manual worker wiring)
  and `modern-gif`. `gif.js` is the lowest-friction, widely used default for a
  no-build static page; revisit if encode time is too slow.

**Geocoding moves to the browser.**
Forward and reverse geocoding call Nominatim directly from client JS, reusing the
existing throttle (≥1.1 s between calls) and an identifying User-Agent-style
request. Reverse-geocode failures fall back to a coordinate label, as today.

**Server is reduced to static hosting (or removed).**
With no `/generate`, `src/server.js` only serves static files; the app can be
hosted on any static host. We keep a minimal static server for local dev and
delete `pipeline.js`, `render.js`, `encode.js`, the Puppeteer dependency, and the
ffmpeg requirement.

## Risks / Trade-offs

- **`getDisplayMedia` UX friction (permission prompt every run, user must pick
  the tab)** → Make the prompt's purpose clear in the UI before calling it; offer
  the direct canvas-capture fallback if the prompt flow is too clumsy.
- **Captured GIF includes unexpected chrome (notification bars, the "sharing this
  tab" indicator, OS cursor)** → Use the full-bleed capture view, crop the
  recorded video to the map region when drawing frames, and capture only for the
  animation window.
- **Chromium-only current-tab capture** → Detect support; show a clear message on
  unsupported browsers and/or fall back to canvas capture.
- **Memory blow-up from buffered frames** → Bound fps × duration, store compact
  frame representations, release immediately after encode; IndexedDB fallback if
  needed.
- **`gif.js` encode is slow/large for many high-res frames** → Downscale frames
  to a `gifWidth` before encoding (as the old pipeline did), cap colors/fps;
  consider `gifenc` if too slow.
- **Nominatim usage from many clients** → Keep the rate-limit and User-Agent
  policy client-side; this is a low-volume prototype.
- **Variable frame timing from screen capture** → Drive frame sampling on a
  fixed timer aligned to the animation clock rather than assuming stream FPS.

## Migration Plan

1. Add the client-side capture mode (full-bleed map, animation, capture, encode)
   behind the existing landing-page generate action.
2. Move geocoding to the client.
3. Switch the landing page's generate action from `POST /generate` to the
   client-side flow.
4. Remove `/generate` and the server pipeline (`pipeline.js`, `render.js`,
   `encode.js`); reduce `server.js` to static serving.
5. Drop the `puppeteer` dependency and the ffmpeg requirement from docs/setup.

Rollback: the backend pipeline remains in git history; revert the change to
restore the server-rendered path.

## Open Questions

- Separate `capture.html` document vs. a full-bleed capture *mode* on the same
  page — decide during apply based on how selection state is passed.
- Crop strategy: rely on the full-bleed view alone, or also crop the recorded
  video to the map bounds when sampling frames?
- Keep a tiny static `server.js` for local dev, or document opening the static
  files / using any static host instead?
