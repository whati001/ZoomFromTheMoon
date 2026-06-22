## 1. Backend: accept coordinates

- [x] 1.1 Add `reverseGeocode(lat, lng)` to `src/geocode.js` using Nominatim's `/reverse` endpoint, reusing the existing throttle and User-Agent; return `{ lat, lng, displayName }` and fall back to a coordinate string if the request fails.
- [x] 1.2 Update `generate()` in `src/pipeline.js` to accept either an address string or a `{ lat, lng }` location; when coordinates are provided, skip forward geocoding and resolve the display name via `reverseGeocode`.
- [x] 1.3 Update `POST /generate` in `src/server.js` to read `lat`/`lng` in addition to `address`, validate that at least one valid location input is present (else 400), and pass the chosen input to `generate()`.

## 2. Frontend: map UI

- [x] 2.1 Add Leaflet CSS/JS includes (CDN) and a map container `<div>` below the input field in `public/index.html`, with OSM tile layer and attribution.
- [x] 2.2 Initialize the Leaflet map with a sensible default center/zoom and a single reusable marker variable.
- [x] 2.3 On map click, place/move the marker and store the selected `{ lat, lng }`.

## 3. Frontend: wire selection to generation

- [x] 3.1 On form submit, send `{ lat, lng }` when a marker is set, otherwise send `{ address }`.
- [x] 3.2 On successful response, recenter the map and place the marker at `data.location.{lat,lng}` and show `data.location.displayName`.

## 4. Verify

- [x] 4.1 Run the server and confirm: clicking the map drops a marker; submitting with a marker generates a zoom at that point; submitting an address still works and recenters the map.
- [x] 4.2 Confirm `/generate` returns 400 when neither address nor coordinates are provided.
