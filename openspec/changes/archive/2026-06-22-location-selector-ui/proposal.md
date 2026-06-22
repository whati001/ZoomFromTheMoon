## Why

Today the landing page geocodes the typed address only at the moment the user
clicks Generate, so there is no chance to see and confirm where the zoom will
target before committing to a (screen-capture + render) run. Users want to enter
a location, see it pinned on the map, nudge it until it's right, and only then
generate. This makes selection a deliberate verify-then-generate step.

## What Changes

- Restructure the landing page into a clear **location selector**: the title
  "Space-to-address zoom", a short description, the selector (input fields +
  map), and a separate **Generate** button.
- Add **address + editable latitude/longitude** input fields. A **Show on map**
  action (button and Enter key) geocodes the address and pins it; the lat/lng
  fields can also be edited directly to place the pin.
- Keep all three in sync with a single marker: geocoding fills the lat/lng
  fields, editing lat/lng moves the marker, and the marker's position is the one
  source of truth for the selected location.
- Make the marker **adjustable on the map** — the user can drag it or click a new
  point to fine-tune, and the lat/lng fields update to match.
- **Decouple Generate from geocoding**: Generate is enabled only once a location
  is pinned and simply runs the existing browser-only capture against the
  confirmed marker (no geocoding at generate time).

## Capabilities

### New Capabilities
<!-- None. All changes refine the existing location-input capability. -->

### Modified Capabilities
- `location-input`: Selection becomes an explicit verify-then-generate flow with
  address + synced lat/lng fields and a draggable marker; the obsolete
  server-side `/generate` endpoint requirements are removed (the backend was
  deleted in the client-side-capture change; generation is covered by
  `client-side-rendering`).

## Impact

- `public/index.html`: new layout — description, location selector (address +
  lat/lng fields + "Show on map"), map, and a separate Generate button.
- `public/app.js`: field/map sync logic, draggable marker, Generate gated on a
  confirmed selection; geocoding moved to the "Show on map" action.
- `public/geocode.js`: unchanged (already provides forward/reverse geocoding).
- No backend or capture-pipeline changes; `client-side-rendering` behavior is
  reused as-is.
