## Why

The selection map shows OpenStreetMap **street** tiles, while the generated GIF
is **satellite** imagery. So what the user frames during selection doesn't look
like what they get, and the zoom they carefully set is thrown away — the GIF
always ends at a fixed zoom (`14`) regardless of how far in or out the user
framed the spot. Showing satellite tiles in the selector, sharing one imagery
source with the GIF, and reusing the user's chosen zoom makes the preview match
the result and gives the user control over how close the zoom ends.

## What Changes

- Switch both the selection map and the GIF capture to the **ArcGIS (Esri)
  three-layer hybrid**: World Imagery satellite base + a transparent roads
  overlay (World Transportation) + a transparent labels overlay (World
  Boundaries and Places), with Esri attribution.
- Share one basemap definition between the Leaflet selection map and the
  MapLibre capture so the preview and the result can't drift.
- Treat the selection map's **current zoom** as part of the confirmed selection.
- On Generate, use the selection map's current zoom as the GIF animation's **end
  zoom** instead of the fixed `endZoom`, so the zoom stops where the user framed
  it. The start (space) zoom is unchanged.
- Clamp the reused end zoom to the range where the imagery stays sharp, so an
  over-zoomed selection doesn't produce a blurry final frame.

## Capabilities

### New Capabilities
<!-- None. This refines existing capabilities. -->

### Modified Capabilities
- `location-input`: the selection map displays the ArcGIS satellite + roads +
  labels hybrid instead of street tiles, and the map's current zoom is part of
  the confirmed selection passed to generation.
- `client-side-rendering`: the capture renders the same ArcGIS hybrid imagery as
  the selection map, and the zoom animation's end zoom is taken from the
  caller-provided selection zoom (clamped to a sharp range) rather than a fixed
  configured value.

## Impact

- `public/basemap.js` (new): shared ArcGIS layer URLs, attribution, and max zoom.
- `public/app.js`: replace the Leaflet OSM tile layer with the three ArcGIS
  layers, set `maxZoom`, and pass `map.getZoom()` to the capture as the end zoom.
- `public/capture.js`: build the MapLibre style from the three ArcGIS raster
  layers; accept an end-zoom override clamped to a sharp maximum.
- No backend changes (there is none). The selection map and the GIF now share one
  imagery source (ArcGIS), so preview and result match.
