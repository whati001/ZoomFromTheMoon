## Why

The rendered GIF zooms to the selected location but shows **no marker**, so the
exact point the user picked isn't called out in the result. The capture map
(MapLibre, in `public/capture.js`) is a separate map from the Leaflet selection
map and never gets a marker. Users expect the pin they placed to be on the final
shot.

## What Changes

- Add a marker at the target location to the capture map, so it appears in the
  rendered GIF.
- Show the marker **only at the end of the zoom** — on the final settled frame
  and the held frames — keeping the early/space portion of the zoom clean. The
  marker is hidden during the intermediate zoom frames.
- Style the marker to **match the selection map's blue pin** so the preview and
  the result look consistent.

## Capabilities

### New Capabilities
<!-- None. This refines the existing rendering behavior. -->

### Modified Capabilities
- `client-side-rendering`: the rendered output includes a target marker that
  appears at the destination on the final frames, matching the selection map's
  marker style.

## Impact

- `public/capture.js`: create a `maplibregl.Marker` at the target (styled blue to
  match Leaflet's default pin), keep it hidden during the zoom, and reveal it for
  the final full-zoom frame and the end-hold frames; it is removed with the rest
  of the capture DOM in cleanup.
- No backend, no new dependency (MapLibre already loaded).
