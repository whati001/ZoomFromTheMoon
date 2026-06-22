## Context

The app is a small Express server serving a single static test form
(`public/index.html`). The form posts `{ address }` to `POST /generate`, which
forward-geocodes via Nominatim (`src/geocode.js`), renders frames, and encodes a
GIF/MP4. There is no build step or frontend framework — `index.html` is plain
HTML/CSS/JS. We want to add a clickable OpenStreetMap so users can pick a point
directly, while keeping the existing address flow working.

## Goals / Non-Goals

**Goals:**
- Let users select a target location by clicking an OSM map under the input.
- Keep the address field working; sync map and address on geocode success.
- Allow `/generate` to accept coordinates directly (no re-geocoding round-trip).
- No build tooling; keep the single static `index.html` approach.

**Non-Goals:**
- No search-as-you-type / autocomplete on the address field.
- No draggable marker, polygons, or multi-point selection (single point only).
- No persisted user preferences or saved locations.
- No self-hosted tile server or map style customization beyond default OSM.

## Decisions

**Map library: Leaflet via CDN.**
Leaflet is the lightweight, de-facto standard for OSM raster tiles, needs no
API key, and works as a single `<script>`/`<link>` include — a fit for the
no-build setup. Alternatives: MapLibre GL (already a project concept for
rendering, but heavier and oriented at vector tiles/WebGL, more than needed for
a click-to-pick picker) and the OSM embed iframe (no click-coordinate access).

**Coordinates are first-class in `/generate`.**
Accept `{ lat, lng }` as an alternative to `{ address }`. When coordinates are
present and valid, skip forward geocoding and use them directly; otherwise fall
back to geocoding the address. This avoids a needless geocode for map picks and
keeps Nominatim load down. The frontend prefers map coordinates when a marker
is set, else sends the typed address.

**Reverse geocode for the display label only.**
The result UI shows `location.displayName`. For a map pick we have coordinates
but no name, so add a `reverseGeocode(lat, lng)` helper in `geocode.js` using
Nominatim's `/reverse` endpoint, reusing the existing throttle and User-Agent.
If reverse geocoding fails, fall back to showing the coordinates so generation
still succeeds.

**Sync direction.** On successful address geocode, the server already returns
`location.{lat,lng,displayName}`; the frontend recenters the map and sets the
marker from that response. Map clicks update an in-memory selected point and
the marker; they do not write back into the address text box (avoids clobbering
what the user typed).

## Risks / Trade-offs

- **OSM tile usage policy** → Use default OSM tiles only for low-volume/testing
  use, set proper attribution, and avoid bulk/automated tile fetching; document
  switching to another tile provider if usage grows.
- **CDN dependency for Leaflet** → Offline/air-gapped runs break. Mitigation:
  the option to vendor Leaflet into `public/` later; acceptable for a test form.
- **Ambiguous selection (both address typed and marker set)** → Define a clear
  precedence (marker wins) and keep them synced on geocode to minimize surprise.
- **Reverse geocode failure** → Fall back to coordinate string for the label;
  never block GIF generation on the label lookup.
