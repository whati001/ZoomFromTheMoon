// Landing page: a verify-then-generate location selector. The user finds a
// location (address geocode or coordinate entry), sees it pinned on the map,
// fine-tunes it (drag / click / edit fields), and only then generates the
// browser-only zoom GIF. The marker is the single source of truth.

import { geocode, reverseGeocode } from "./geocode.js";
import { requestCaptureStream, captureGif } from "./capture.js";
import { ARCGIS, ESRI_ATTRIBUTION, MAX_ZOOM } from "./basemap.js";

const locateForm = document.getElementById("locate-form");
const addressInput = document.getElementById("address");
const latInput = document.getElementById("lat");
const lngInput = document.getElementById("lng");
const selection = document.getElementById("selection");
const status = document.getElementById("status");
const result = document.getElementById("result");
const go = document.getElementById("go");

// Leaflet selection map with a single draggable marker. It uses the same ArcGIS
// hybrid (satellite + roads + labels) the GIF is rendered from, so the preview
// matches the result and the selection zoom maps 1:1 to the capture zoom.
const map = L.map("map").setView([20, 0], 2);
// Stack bottom→top: imagery, then transparent roads, then transparent labels.
L.tileLayer(ARCGIS.satellite, {
  maxZoom: MAX_ZOOM,
  tileSize: 256,
  attribution: ESRI_ATTRIBUTION,
}).addTo(map);
L.tileLayer(ARCGIS.roads, { maxZoom: MAX_ZOOM, tileSize: 256 }).addTo(map);
L.tileLayer(ARCGIS.labels, { maxZoom: MAX_ZOOM, tileSize: 256 }).addTo(map);

let marker = null;
let selected = null; // confirmed { lat, lng } — the marker's position
let lastDisplayName = null; // label from the most recent successful geocode
let syncing = false; // guard so programmatic field/marker writes don't loop

// --- single source of truth: the marker -----------------------------------

// Place/move the marker to a point, recenter, sync fields + readout, and
// enable Generate. `fromFields` avoids writing back over the inputs the user
// is editing.
function setLocation(lat, lng, { zoom, fromFields = false } = {}) {
  selected = { lat, lng };

  if (marker) {
    marker.setLatLng([lat, lng]);
  } else {
    marker = L.marker([lat, lng], { draggable: true }).addTo(map);
    marker.on("dragend", () => {
      const p = marker.getLatLng();
      lastDisplayName = null; // moved away from any geocoded label
      setLocation(p.lat, p.lng);
    });
  }

  map.setView([lat, lng], zoom ?? Math.max(map.getZoom(), 5));

  syncing = true;
  if (!fromFields) {
    latInput.value = lat.toFixed(6);
    lngInput.value = lng.toFixed(6);
  }
  syncing = false;

  selection.textContent = `Selected: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  go.disabled = false;
}

// --- address geocoding: "Show on map" (button + Enter) --------------------

locateForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const address = addressInput.value.trim();
  if (!address) return;
  status.textContent = "Looking up address…";
  try {
    const r = await geocode(address);
    lastDisplayName = r.displayName;
    setLocation(r.lat, r.lng, { zoom: 13 });
    status.textContent = "Found: " + r.displayName;
  } catch (err) {
    status.textContent = "Error: " + (err.message || err);
  }
});

// --- coordinate entry: apply on Enter / blur ------------------------------

function applyFields() {
  if (syncing) return;
  const lat = Number(latInput.value);
  const lng = Number(lngInput.value);
  const valid =
    latInput.value.trim() !== "" &&
    lngInput.value.trim() !== "" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180;
  if (!valid) {
    status.textContent = "Enter a valid lat (-90..90) and lng (-180..180).";
    return;
  }
  lastDisplayName = null; // coordinates entered directly; no address label
  setLocation(lat, lng, { zoom: 13, fromFields: true });
}

for (const el of [latInput, lngInput]) {
  el.addEventListener("change", applyFields); // fires on blur / Enter commit
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      applyFields();
    }
  });
}

// --- map click to (re)place the pin ---------------------------------------

map.on("click", (e) => {
  lastDisplayName = null;
  setLocation(e.latlng.lat, e.latlng.lng);
});

// --- generate: uses the confirmed marker, no geocoding at generate time ----

let busy = false;

go.addEventListener("click", async () => {
  if (busy || !selected) return;

  // getDisplayMedia needs a user gesture. Request the stream first, before any
  // await that could consume this click's transient activation.
  let stream;
  try {
    status.textContent = "Requesting screen capture… choose this tab.";
    stream = await requestCaptureStream();
  } catch (err) {
    status.textContent =
      "Screen capture is required to generate the GIF: " + (err.message || err);
    return;
  }

  busy = true;
  go.disabled = true;
  result.innerHTML = "";

  const target = { ...selected };
  try {
    // Resolve a display label only (targeting uses the confirmed coordinates).
    let displayName = lastDisplayName;
    if (!displayName) {
      status.textContent = "Resolving location label…";
      displayName = (await reverseGeocode(target.lat, target.lng)).displayName;
    }

    // Reuse the framing the user set: end the GIF zoom at the selection map's
    // current zoom (capture clamps it to the sharp imagery range).
    const { url, blob } = await captureGif(
      target,
      stream,
      (msg) => (status.textContent = msg),
      { endZoom: map.getZoom() }
    );

    status.textContent = "Done: " + displayName;
    result.innerHTML =
      `<img src="${url}" alt="zoom gif" />` +
      `<p><a id="download" href="${url}" download="satellite-zoom.gif">Download GIF</a> ` +
      `(${(blob.size / 1024 / 1024).toFixed(1)} MB)</p>`;
  } catch (err) {
    // captureGif stops the stream itself; ensure it's stopped on early failures.
    if (stream) stream.getTracks().forEach((t) => t.stop());
    status.textContent = "Error: " + (err.message || err);
  } finally {
    busy = false;
    go.disabled = false;
  }
});
