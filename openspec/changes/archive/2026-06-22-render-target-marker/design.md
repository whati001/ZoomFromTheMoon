## Context

`public/capture.js` builds a dedicated MapLibre map (`initMap`) centered on the
target and steps the zoom from `startZoom` to the end zoom, sampling frames from
the getDisplayMedia stream. The selection map (Leaflet, `app.js`) shows a draggable
blue pin, but the capture map has no marker, so the GIF never shows the picked
point. Because the GIF is a screen capture of the tab, anything rendered on the
capture map — including a `maplibregl.Marker` DOM overlay — is recorded.

The capture map is **always centered on the target** (only the zoom changes), so
a marker at the target sits at screen center the whole time. The user wants it
shown only at the end, so it must be hidden during the zoom and revealed for the
final frames.

## Goals / Non-Goals

**Goals:**
- A marker at the target appears in the rendered GIF.
- It shows only on the final settled frame + the held end frames; early zoom is
  clean.
- It matches the selection map's blue pin style.

**Non-Goals:**
- A drop/bounce-in animation (a simple reveal is enough; can add later).
- Marker on the selection map (already exists) or any interactivity in capture.
- Changing camera path, imagery, or encoding.

## Decisions

**Use a `maplibregl.Marker`, hidden until the final frame.**
Create the marker at `[target.lng, target.lat]` with a blue color matching the
Leaflet pin, but don't add it (or keep its element `display:none`) during the
intermediate frames. In the final-frame branch of the capture loop — before
`gotoZoom` + settle — reveal it, so the settled final frame and the duplicated
end-hold frames include it. Intermediate frames (paint-only, marker hidden) stay
clean.
- _Why reveal before the settle wait:_ the existing `idle` + `settleMs` on the
  final frame already lets the screen-capture stream catch up, so the marker is
  on-screen and captured by the time we sample.
- _Alternative considered:_ a GeoJSON symbol layer with an icon — also captured,
  but needs an image/sprite loaded into the style; a `Marker` is a one-liner DOM
  overlay that's always on top.

**Match the selection pin via marker color.**
`new maplibregl.Marker({ color: "#2f81f7" })` renders a blue teardrop pin close to
Leaflet's default and the app's accent, keeping preview and result consistent.
Exact pixel-matching of Leaflet's PNG is unnecessary.

**Reveal window = final frame + end hold.**
The marker is visible for `1 + endHoldFrames` frames at the destination (~0.3s at
15fps), reading clearly as "landed on the target" without intruding on the zoom.
Keep a small flag/config if we later want to fade it in over the last few frames.

## Risks / Trade-offs

- **Marker covers the exact center point at full zoom** → Expected for a pin; the
  tip points at the location. A dot/ring would obscure less, but the user chose
  the pin style for consistency.
- **Stream lag hides the marker on the very first final frame** → The final-frame
  `settleMs` wait already covers stream catch-up; reveal happens before it.
- **Globe projection marker placement at the target** → Marker tracks the map
  projection automatically; centered target keeps it stable.

## Open Questions

- Whether to fade/drop the marker in over the last few real frames for polish —
  deferred; a clean reveal on the settled frame is sufficient for now.
