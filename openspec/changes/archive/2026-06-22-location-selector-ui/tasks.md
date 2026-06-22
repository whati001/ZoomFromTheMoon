## 1. Layout & markup

- [x] 1.1 Restructure `public/index.html`: title "Space-to-address zoom", a short description, a location-selector block (address field, latitude field, longitude field, and a "Show on map" button), the map, and a separate Generate button.
- [x] 1.2 Add styles for the selector (field grouping/labels for lat/lng, button states) consistent with the existing dark theme.

## 2. Field ↔ marker sync

- [x] 2.1 Make the Leaflet marker draggable and treat its position as the single source of truth for the selection; on map click and marker `dragend`, update the lat/lng fields.
- [x] 2.2 Implement "Show on map" (button + Enter in the address field): forward-geocode the address, place/move the marker, recenter, and fill the lat/lng fields.
- [x] 2.3 Apply edited lat/lng fields (on Enter/blur) to move the marker and recenter, with validation (lat ∈ [-90,90], lng ∈ [-180,180]); ignore invalid input.
- [x] 2.4 Guard against sync loops so programmatic field/marker updates don't re-trigger their own handlers.

## 3. Generate gating & flow

- [x] 3.1 Disable Generate until a marker is set; enable it once a location is pinned.
- [x] 3.2 On Generate, request `getDisplayMedia` within the gesture and run `captureGif` against the confirmed marker coordinates without re-geocoding; resolve a display label from the last geocode or a reverse-geocode fallback for coordinate-only pins.

## 4. Verify

- [x] 4.1 Enter an address, click "Show on map", and confirm the marker, map center, and lat/lng fields all update to the geocoded point. _(Confirmed working by the user.)_
- [x] 4.2 Adjust by dragging the marker and by editing the lat/lng fields; confirm the fields and marker stay in sync and invalid coordinates are rejected. _(Headless-verified: valid coords → marker + synced fields + Generate enabled; out-of-range lat rejected with message and marker unchanged; marker is draggable.)_
- [x] 4.3 Confirm Generate is disabled with no selection, enabled after pinning, and that generating targets the confirmed marker and produces the GIF. _(Confirmed working by the user.)_
