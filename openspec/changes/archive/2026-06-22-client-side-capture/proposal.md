## Why

The app currently needs a Node/Express backend that drives a headless Puppeteer
browser to render the MapLibre zoom and ffmpeg to encode the GIF/MP4. That stack
is heavy to host, slow per request, and serializes every render through one
server. The whole experience — selecting a location, animating the zoom, and
producing a GIF — can run entirely in the user's own browser, eliminating the
server, the headless-browser farm, and the ffmpeg dependency.

## What Changes

- **BREAKING**: Remove the backend. Delete `POST /generate`, the server-side
  render/encode pipeline (`pipeline.js`, `render.js`, `encode.js`), the
  Puppeteer dependency, and the ffmpeg requirement. The app becomes a static
  site (it can still be served by any static host, including the existing
  Express static handler if kept purely for local dev).
- Keep the landing page selection UX: the user picks a target via the address
  field or by clicking the Leaflet map (the existing `location-input` flow).
- Move geocoding to the client: forward geocode (address → coords) and reverse
  geocode (coords → display name) are called directly from the browser against
  Nominatim, honoring its rate-limit and User-Agent policy.
- Add a dedicated **full-bleed capture view** that shows only the MapLibre map
  filling the viewport (no form, hints, or controls), so the captured frames
  contain just the map. This is the intermediate "clean stage" the screen
  capture records.
- On generate, request screen capture via `getDisplayMedia` (current-tab
  preference), run the space-to-target zoom animation in the capture view, and
  record frames from the resulting `MediaStream`.
- Buffer captured frames in memory (not `localStorage`, which is too small and
  string-only), encode them to a GIF in the browser with `gif.js` (web worker),
  offer the GIF for download, then release the buffered frames.

## Capabilities

### New Capabilities
- `client-side-rendering`: How the browser produces the zoom GIF without a
  backend — the full-bleed capture view, screen capture via `getDisplayMedia`,
  the in-browser zoom animation, frame buffering and cleanup, and GIF encoding
  with `gif.js`.

### Modified Capabilities
<!-- The location-input capability is defined in the not-yet-archived
     add-map-location-picker change and has no entry in openspec/specs/ yet,
     so there is no main spec to delta here. The landing-page selection UX is
     intentionally preserved. -->

## Impact

- `public/index.html`: landing page keeps map/address selection but now triggers
  the client-side capture flow instead of `POST /generate`; geocoding moves
  client-side.
- New client code (e.g. `public/capture.html` / `public/capture.js` or a
  capture mode within the SPA): full-bleed map, zoom animation, `getDisplayMedia`
  capture, frame buffering, `gif.js` encode, download, cleanup.
- `src/server.js`: `/generate` removed; server reduced to static file serving
  (or dropped entirely in favor of any static host).
- Removed: `src/pipeline.js`, `src/render.js`, `src/encode.js`, server-side
  `geocode.js` usage, the `puppeteer` dependency, and the ffmpeg requirement.
- Added client dependency: `gif.js` (and its web worker), MapLibre GL JS in the
  capture view. Both can be CDN-loaded or vendored into `public/`.
- Browser support narrows to Chromium-based browsers (Chrome/Edge/Opera) for the
  `getDisplayMedia` current-tab capture path.
