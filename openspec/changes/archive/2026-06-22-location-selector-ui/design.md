## Context

The landing page (`public/index.html` + `public/app.js`) currently has an
address field, a Leaflet selection map, and a Generate button. Geocoding happens
only inside the submit handler, immediately before requesting screen capture and
running the browser-only zoom (the `client-side-rendering` capability). There is
no opportunity to preview/confirm the target first. This change reshapes the page
into an explicit location selector (address + lat/lng fields, draggable marker)
where selection is confirmed before Generate. No backend or capture-pipeline
changes — only the selection UI and its wiring.

## Goals / Non-Goals

**Goals:**
- A clear layout: title, description, location selector (fields + map), Generate.
- Address + editable lat/lng fields kept in sync with one marker.
- "Show on map" geocodes on explicit action (button + Enter), not on Generate.
- Marker adjustable by drag and click; fields follow the marker.
- Generate is enabled only with a confirmed location and uses it directly.

**Non-Goals:**
- Changing the capture/encode pipeline or `client-side-rendering` behavior.
- Search-as-you-type/autocomplete or live geocoding while typing.
- Reverse geocoding the marker into the address text (avoids clobbering input).
- Multiple markers, shapes, or saved locations.

## Decisions

**Single source of truth: the marker.**
The selected location is the marker's `{ lat, lng }`. Address geocoding, lat/lng
field edits, clicks, and drags all converge on moving the marker; the marker then
drives the lat/lng field values and the Generate payload. This avoids
three-way drift between address text, number fields, and pin.
- _Alternative considered:_ a separate `selected` state object updated from each
  input independently — more places to keep in sync and easier to desync. The
  marker-as-truth model centralizes it.

**Explicit "Show on map" action, per the chosen UX.**
A button plus Enter-in-address triggers forward geocoding. This is predictable
and friendly to Nominatim's ≤1 req/s policy (reusing the existing throttle in
`public/geocode.js`). Editing lat/lng and committing (blur or an "apply"/Enter)
moves the marker without geocoding.
- _Alternative considered:_ debounced live geocoding while typing — smoother but
  multiplies Nominatim requests and complicates rate-limiting; rejected.

**Draggable Leaflet marker for fine-tuning.**
Create the marker with `{ draggable: true }`; on `dragend` (and on map `click`)
update the lat/lng fields from the marker position. Reverse geocoding on
adjust is intentionally skipped to keep moves instant and quiet.

**Decouple Generate from geocoding.**
Generate is disabled until a marker exists. The submit/Generate handler keeps the
existing order — request `getDisplayMedia` within the user gesture, then run
`captureGif` against the confirmed coordinates — but no longer geocodes (the
location is already resolved). A display label for the result still comes from
the last successful geocode or a reverse-geocode fallback at generate time if
only coordinates were entered.
- _Note:_ if the user pinned via coordinates only (never geocoded an address),
  we still want a human-readable result label, so generate may `reverseGeocode`
  the confirmed point for the label only — this does not affect targeting.

**Keep it plain static, no build step.**
Continue with `public/index.html` + ES module `public/app.js`; only DOM, styles,
and wiring change. `geocode.js` and `capture.js` are reused unchanged.

## Risks / Trade-offs

- **Field/marker sync loops (editing a field updates the marker which updates the
  field…)** → Guard updates so programmatic field/marker writes don't re-trigger
  their own handlers (a simple "updating" flag or set-without-event helper).
- **Invalid coordinate input (out of range / non-numeric)** → Validate lat in
  [-90, 90], lng in [-180, 180]; ignore/flag invalid entries rather than moving
  the marker to a bad point.
- **User edits address after pinning, expecting Generate to use the new text** →
  Because Generate uses the marker, stale address text could mislead; mitigate by
  requiring "Show on map" to re-pin, and visually tying the marker to the current
  selection (e.g. show the confirmed coordinates near Generate).
- **Coordinate-only pin has no nice label** → Reverse-geocode at generate time for
  the label only, with the existing coordinate-string fallback.

## Open Questions

- How to "apply" edited lat/lng: on blur, on Enter, or a small "Show on map"
  shared button that also reads the coordinate fields? Decide during apply;
  leaning toward Enter/blur on the number fields plus the shared button reading
  whichever input changed last.
- Whether to show the confirmed coordinates/label as a small readout next to
  Generate for reassurance (nice-to-have).
