# Zoom From The Moon

Generate a "from space, zoom to an address" animated GIF for any location —
**entirely in your browser**, fully free stack, no paid API keys, no backend.

- **Geocoding:** OpenStreetMap / Nominatim, called from the browser (no key)
- **Map:** MapLibre GL JS globe + atmosphere, rendered client-side (no key)
- **Imagery:** EOX Sentinel-2 cloudless tiles (no key — see license note)
- **Capture:** the browser's Screen Capture API (`getDisplayMedia`)
- **Encoding:** `gif.js` in a web worker — no ffmpeg

## Requirements

- A Chromium-based browser (Chrome / Edge / Opera) for current-tab screen
  capture. Other browsers may work but are not the target.
- Network access at runtime (map/library CDNs + satellite tiles + Nominatim).
- Node.js 20+ is optional — only to serve the static files locally.

## Run

The app is just static files in `public/`. Serve them any way you like:

```bash
npm install    # only express, for the local static server
npm start
# open http://localhost:3000
```

(Or point any static host / `python3 -m http.server` at `public/`.)

## How to use

1. Pick a target: type an address, **or** click a point on the map.
2. Click **Generate**. When the browser asks what to share, choose **this tab**.
3. The page opens a full-screen map, animates the space-to-target zoom while
   recording the tab, encodes the frames to a GIF, and offers it for download.

## How it works

Everything runs client-side (no server generation endpoint):

1. `public/geocode.js` — Nominatim forward/reverse lookup (throttled to ≤1
   req/s). Map picks use coordinates directly; reverse geocoding supplies the
   display label.
2. `public/capture.js` — requests a capture stream via `getDisplayMedia`, shows
   a **full-bleed** MapLibre satellite globe (so the recording contains only the
   map), steps the camera zoom **frame by frame** (eased), samples each frame
   from the capture stream into an in-memory buffer, then encodes the buffer to
   a GIF with `gif.js` and releases the frames. Only the **final** frame waits
   for tiles to fully load (so the resting shot is sharp); intermediate frames
   are captured immediately for speed.
3. `public/app.js` — the landing page: Leaflet selection map, address field, and
   orchestration of the above.

`src/server.js` is a tiny Express static server for local dev only.

Tunables live in the `cfg` object at the top of `public/capture.js`. Defaults:
**480px wide, 15fps, 5s** (~75 frames), zoom 2.2 → selection zoom. The GIF is
encoded with a **single global palette** and a light **Atkinson dither** to keep
it small (~1-2 MB). To trade size vs. quality, adjust `gifWidth` / `fps` /
`durationSec` / `dither` (`false` = smallest, `"FloydSteinberg"` = smoothest).

## Notes & caveats

- **Screen capture UX:** `getDisplayMedia` prompts every run and the user must
  pick the tab; current-tab capture is Chromium-only. The capture records the
  whole tab viewport, which is why the zoom runs in a full-bleed map view.
- **Frame storage:** frames are buffered in memory for a single run (not
  `localStorage`, which is far too small) and released after encoding.
- **Imagery license:** the map uses the Esri/ArcGIS World Imagery + roads +
  labels hybrid (defined in `public/basemap.js`), which requires Esri
  attribution and is subject to Esri's terms. Verify usage limits before any
  commercial use, or swap the tile source in `public/basemap.js`.
- **Nominatim public endpoint** is for moderate, end-user-triggered volume only
  (no batch). Browsers cannot set a custom `User-Agent`, so requests identify
  via the automatically sent `Referer`/`Origin` — keep usage low-volume.
