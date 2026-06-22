## 1. Shared ArcGIS basemap

- [x] 1.1 Add `public/basemap.js` exporting the three ArcGIS layer URLs (World Imagery, World Transportation, World Boundaries and Places), the Esri attribution, and the max zoom.

## 2. Apply the hybrid to both maps

- [x] 2.1 In `public/app.js`, replace the OSM `tileLayer` with the three ArcGIS Leaflet layers stacked satellite → roads → labels, with attribution and `maxZoom`.
- [x] 2.2 In `public/capture.js`, build the MapLibre style from the three ArcGIS raster sources/layers (same order) so the capture matches the selection map.

## 3. Reuse the selection zoom

- [x] 3.1 In `public/capture.js`, make `captureGif` accept an optional end-zoom override and clamp it to `[minEndZoom, maxEndZoom]` (sharp cap); fall back to the configured default when none is provided.
- [x] 3.2 In `public/app.js`, on Generate read `map.getZoom()` and pass it to `captureGif` as the end-zoom override.

## 4. Verify

- [x] 4.1 Confirm the selection map renders satellite imagery with road and place-label overlays and shows Esri attribution. _(Headless-verified: tiles from `server.arcgisonline.com` across all three services — World_Imagery, World_Transportation, World_Boundaries_and_Places — 3 stacked layers, Esri attribution shown.)_
- [x] 4.2 Confirm the generated GIF shows the same hybrid (roads + place labels over satellite), matching the preview. _(Confirmed working by the user.)_
- [x] 4.3 Confirm a closer-framed selection yields a GIF that ends more zoomed-in than a wider-framed selection, and that an over-zoomed selection is clamped (no blurry end frame). _(Confirmed working by the user.)_
