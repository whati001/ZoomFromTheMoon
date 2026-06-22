## Context

The selection map (`public/app.js`, Leaflet) used OpenStreetMap street tiles,
while the GIF capture (`public/capture.js`, MapLibre globe) used EOX Sentinel-2
satellite tiles and always animated `startZoom 2.2 → endZoom 14` (fixed in
`cfg`). Two mismatches: the preview didn't look like the result, and the zoom the
user framed was ignored. Both map stacks use the standard 256px web-mercator tile
pyramid, so a Leaflet zoom level maps 1:1 to a MapLibre zoom level for the same
source — which makes carrying the selection zoom into the capture exact. This
change moves both maps onto one ArcGIS hybrid basemap and reuses the selection
zoom.

## Goals / Non-Goals

**Goals:**
- Selection map and GIF capture share one ArcGIS hybrid basemap: satellite +
  roads + labels.
- The selection map's current zoom becomes the GIF's end zoom.
- Clamp the reused end zoom so an over-zoomed selection doesn't render blurry.

**Non-Goals:**
- Changing the start (space) zoom, capture mechanics, projection, or duration.
- Vector basemaps or styled labels (raster overlays are sufficient and simplest).

## Decisions

**ArcGIS (Esri) three-layer hybrid, shared via one module.**
Use Esri World Imagery as the satellite base, World Transportation as a
transparent roads overlay, and World Boundaries and Places as a transparent
labels overlay, stacked bottom→top. The layer URLs, attribution, and max zoom
live in a new `public/basemap.js` imported by both `app.js` (Leaflet
`tileLayer`s) and `capture.js` (MapLibre raster sources/layers), so the preview
and the GIF cannot drift.
- _Why ArcGIS over EOX:_ roads + place labels make the target legible, and World
  Imagery reaches higher zoom (~19) than EOX (~16) for closer framing.
- _Why raster overlays:_ Esri serves transparent PNG reference tiles that compose
  directly over imagery in both Leaflet and MapLibre — no vector styling needed.
- _Alternative considered:_ a single imagery layer (no roads/labels) — simpler but
  the user specifically wants roads and labels.

**Carry `map.getZoom()` as the capture end zoom, clamped.**
On Generate, read the Leaflet map's current zoom and pass it to `captureGif` as an
`endZoom` option. `resolveEndZoom` clamps it to `[cfg.minEndZoom, cfg.maxEndZoom]`
(`5`–`18`), where `maxEndZoom` keeps the final frame within World Imagery's sharp
range; when no zoom is provided it falls back to `cfg.endZoom` (`14`). Leaflet
integer zoom ↔ MapLibre fractional zoom on the same 256px pyramid are directly
comparable, so no scale conversion is needed.

**Keep the change surface small.**
Only `public/basemap.js` (new), `public/app.js` (tile layers + pass zoom), and
`public/capture.js` (style from shared layers + accept/clamp `endZoom`) change.

## Risks / Trade-offs

- **Esri tile usage terms/attribution** → Show the required Esri attribution; keep
  to reasonable interactive volume. Same class of dependency as before.
- **Over-zoom blur past imagery availability** → `maxEndZoom` clamp (18) keeps the
  end frame within the sharp range; the selection map allows up to 19 but the GIF
  caps slightly below.
- **Three raster layers = more tile requests** → Acceptable for an interactive
  picker and a short capture; overlays are lightweight transparent PNGs.
- **Leaflet vs MapLibre zoom drift at extremes** → Negligible on the shared 256px
  mercator pyramid within the clamped range.

## Open Questions

- Exact `maxEndZoom` (currently 18) vs allowing the full 19 — 18 is a safe sharp
  cap; revisit if users want to frame even closer.
