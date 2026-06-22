## Why

Today the only way to choose a location is to type a free-form address, which is
then geocoded via Nominatim. This is awkward for places without a clean address,
for fine-tuning the exact point of interest, and for users who already know
roughly where they want to zoom on a map. Letting users click a point on an
OpenStreetMap directly removes the guesswork and makes location selection visual
and precise.

## What Changes

- Add an interactive OpenStreetMap (Leaflet + OSM tiles) below the address input
  on the test form.
- Clicking the map drops/moves a marker and selects that point as the target
  location (lat/lng).
- Typing an address and submitting still works; on success the map recenters and
  places the marker at the geocoded result, keeping the two inputs in sync.
- The `/generate` endpoint accepts coordinates (`lat`/`lng`) in addition to an
  `address`, so a map-selected point can be rendered without re-geocoding.
- When coordinates are submitted, a display name is resolved via reverse
  geocoding (Nominatim) for the result label.

## Capabilities

### New Capabilities
- `location-input`: How a user selects the target location for the zoom — via
  free-form address text and/or by picking a point on an interactive map, and how
  that selection is sent to and accepted by the generation endpoint.

### Modified Capabilities
<!-- No existing specs; nothing to modify. -->

## Impact

- `public/index.html`: add the map UI, Leaflet assets, marker/selection logic,
  and sync between the address field and the map.
- `src/server.js`: `/generate` accepts `{ lat, lng }` as an alternative to
  `{ address }`.
- `src/pipeline.js`: `generate()` accepts coordinates and skips forward
  geocoding when they are provided.
- `src/geocode.js`: add a reverse-geocode helper (coords -> display name).
- Dependencies: Leaflet loaded client-side (CDN or vendored); no new server
  dependency. OSM tile usage must respect the OSM tile usage policy.
