## 1. Add the target marker

- [x] 1.1 In `public/capture.js`, create a `maplibregl.Marker` at `[target.lng, target.lat]` styled blue to match the selection pin (`{ color: "#2f81f7" }`), kept hidden initially.

## 2. Reveal only at the end

- [x] 2.1 In the capture loop's final-frame branch, reveal the marker before the `gotoZoom` + settle so the final settled frame (and the end-hold frames) include it; keep it hidden for all intermediate frames.
- [x] 2.2 Ensure the marker is torn down with the capture DOM in `cleanup`.

## 3. Verify

- [x] 3.1 Generate a GIF and confirm the target marker appears at the destination on the final/resting frames and is absent during the early/space zoom. _(Confirmed working by the user.)_
- [x] 3.2 Confirm the marker style/position matches the selection map's pin (centered on the picked point). _(Confirmed working by the user.)_
