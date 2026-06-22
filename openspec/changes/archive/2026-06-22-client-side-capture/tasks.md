## 1. Client-side geocoding

- [x] 1.1 Add a browser geocoding module (e.g. `public/geocode.js`) with `geocode(address)` and `reverseGeocode(lat, lng)` calling Nominatim directly, reusing a ≥1.1s throttle and an identifying request; reverse-geocode failures fall back to a coordinate label.
- [x] 1.2 Wire the landing page selection to client geocoding: address submit forward-geocodes, map-point submit uses coords + reverse-geocode, and the resolved display name is shown.

## 2. Vendor client libraries

- [x] 2.1 Add MapLibre GL JS (CSS/JS) for the capture view via CDN or vendored into `public/`.
- [x] 2.2 Add `gif.js` and its web worker (`gif.worker.js`) via CDN or vendored into `public/`.

## 3. Full-bleed capture view

- [x] 3.1 Create the capture view (capture mode overlay or `capture.html`) where the MapLibre map fills the viewport with no form, hints, or visible controls.
- [x] 3.2 Pass the selected `{ lat, lng }` and display name into the capture view (in-page state or query/sessionStorage if a separate document).
- [x] 3.3 Implement the space-to-target zoom animation in the capture view from a far-out view to the target, with a configurable duration and fps.

## 4. Screen capture and frame buffering

- [x] 4.1 Request `getDisplayMedia({ video: { displaySurface: 'browser' }, preferCurrentTab: true })`; on denial/cancel, abort generation and inform the user.
- [x] 4.2 Sample frames from the stream on a fixed timer aligned to the animation clock (draw the stream video to a 2D canvas), buffering frames in an in-memory array (not localStorage).
- [x] 4.3 Stop all stream tracks and release buffered frames when the run completes or aborts.

## 5. In-browser GIF encoding

- [x] 5.1 Feed buffered frames to `gif.js` (downscale to a configurable `gifWidth`, bounded fps/colors) and encode to a GIF Blob in a web worker.
- [x] 5.2 Turn the GIF Blob into an object URL; show it for preview and offer download; revoke the URL and drop frame references afterward.

## 6. Remove the backend

- [x] 6.1 Switch the landing page generate action from `POST /generate` to the client-side capture flow.
- [x] 6.2 Remove `/generate` and reduce `src/server.js` to static file serving (or document static hosting); delete `src/pipeline.js`, `src/render.js`, `src/encode.js` and server-side geocoding usage.
- [x] 6.3 Remove the `puppeteer` dependency from `package.json` and drop the ffmpeg requirement from docs/setup.

## 7. Verify

- [x] 7.1 In a Chromium browser, select via address and via map click, run generation, grant capture, and confirm a GIF of just the map zoom is produced and downloadable. _(Confirmed working by the user.)_
- [x] 7.2 Confirm the captured GIF contains only the map (no landing-page form/controls) and that denying the capture prompt aborts cleanly with a message. _(Confirmed working by the user.)_
- [x] 7.3 Confirm no request hits a backend generation endpoint and that buffered frames are released after encoding. _(Verified: `POST /generate` → 404, only Nominatim fetches in client code; `captureGif` releases frames in a `finally` block.)_
