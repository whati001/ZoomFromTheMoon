// Browser-only generation pipeline.
//
// Given a target { lat, lng }, this module:
//   1. asks for a screen-capture stream via getDisplayMedia (current tab),
//   2. shows a full-bleed MapLibre satellite globe (no UI chrome) as the
//      "capture stage" so recorded frames contain only the map,
//   3. steps the camera from a far-out view to the target, sampling one frame
//      per step from the capture stream into an in-memory buffer,
//   4. encodes the buffered frames into a GIF in the browser with gif.js,
//   5. releases the stream, the overlay, and the buffered frames.
//
// No backend, no ffmpeg. getDisplayMedia must be called from a user gesture,
// so the caller requests the stream first (see requestCaptureStream).

import { ARCGIS, ESRI_ATTRIBUTION, MAX_ZOOM } from "./basemap.js";

const cfg = {
  width: 1280,
  height: 720,
  fps: 15,
  durationSec: 5,
  startZoom: 2.2,
  endZoom: 14, // default end zoom when no selection zoom is provided
  minEndZoom: 5, // floor for a reused selection zoom (keep the zoom meaningful)
  maxEndZoom: 18, // sharp cap within the ArcGIS World Imagery range
  gifWidth: 480, // size-vs-quality tunable (smaller = smaller file)
  // Encoder options. A single global palette (instead of per-frame local color
  // tables) and a lighter dither keep the file small and the encode fast.
  globalPalette: true,
  dither: "Atkinson", // light error-diffusion; false = smallest, "FloydSteinberg" = smoothest
  quality: 10, // gif.js NeuQuant sampling (higher = faster, coarser)
  // Hold the final settled frame so the GIF rests on the destination.
  endHoldFrames: 4,
  // Delay before sampling the final frame, so the live capture stream has caught
  // up with the freshly painted on-screen frame. Intermediate frames don't wait.
  settleMs: 90,
};

const totalFrames = () => Math.round(cfg.fps * cfg.durationSec);

// Resolve the animation end zoom: use the caller's selection zoom when given,
// clamped to the sharp imagery range; otherwise fall back to the default.
function resolveEndZoom(requested) {
  if (!Number.isFinite(requested)) return cfg.endZoom;
  return Math.min(cfg.maxEndZoom, Math.max(cfg.minEndZoom, requested));
}

// ArcGIS hybrid imagery (shared with the selection map): a satellite base plus
// transparent roads and labels overlays. Esri tiles require attribution.
const rasterSource = (url) => ({
  type: "raster",
  tiles: [url],
  tileSize: 256,
  maxzoom: MAX_ZOOM,
  attribution: ESRI_ATTRIBUTION,
});
const MAP_STYLE = {
  version: 8,
  projection: { type: "globe" },
  sources: {
    satellite: rasterSource(ARCGIS.satellite),
    roads: rasterSource(ARCGIS.roads),
    labels: rasterSource(ARCGIS.labels),
  },
  layers: [
    { id: "bg", type: "background", paint: { "background-color": "#000" } },
    { id: "satellite", type: "raster", source: "satellite" },
    { id: "roads", type: "raster", source: "roads" },
    { id: "labels", type: "raster", source: "labels" },
  ],
  sky: {
    "sky-color": "#0a1a33",
    "sky-horizon-blend": 0.5,
    "horizon-color": "#88a7d0",
    "horizon-fog-blend": 0.5,
    "fog-color": "#ffffff",
    "fog-ground-blend": 0.2,
  },
};

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Request a screen-capture stream, preferring the current tab. MUST be called
 * synchronously from a user gesture (e.g. the submit handler) before any await
 * that could consume the page's transient activation.
 * @returns {Promise<MediaStream>}
 */
export function requestCaptureStream() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
    return Promise.reject(
      new Error("Screen capture (getDisplayMedia) is not supported in this browser.")
    );
  }
  return navigator.mediaDevices.getDisplayMedia({
    video: { displaySurface: "browser", frameRate: cfg.fps },
    audio: false,
    preferCurrentTab: true,
  });
}

/**
 * Run the full capture + encode for a target location.
 * @param {{lat:number, lng:number}} target
 * @param {MediaStream} stream - from requestCaptureStream()
 * @param {(msg:string)=>void} [onStatus] - progress callback
 * @param {{endZoom?:number}} [opts] - optional selection zoom to end the
 *   animation on (clamped to the sharp imagery range)
 * @returns {Promise<{blob:Blob, url:string, width:number, height:number}>}
 */
export async function captureGif(target, stream, onStatus = () => {}, opts = {}) {
  const endZoom = resolveEndZoom(opts.endZoom);
  // Frames live here for one run only; released in the finally block.
  let frames = [];
  let overlay, map, video, marker;

  // Loading overlay shown during the (slow) encode, after recording stops.
  const loaderEl = document.getElementById("encoding-loader");
  const loaderText = document.getElementById("encoding-text");

  const cleanup = () => {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (marker) marker.remove();
    if (map) map.remove();
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    if (video) {
      video.srcObject = null;
      video.remove();
    }
    if (loaderEl) loaderEl.classList.add("hidden"); // success, failure, or abort
    frames = []; // drop references so the buffers can be collected
  };

  try {
    // 1. Full-bleed capture stage: only the map is visible while recording.
    overlay = document.createElement("div");
    overlay.id = "capture-stage";
    Object.assign(overlay.style, {
      position: "fixed",
      inset: "0",
      zIndex: "9999",
      background: "#000",
      margin: "0",
    });
    document.body.appendChild(overlay);

    onStatus("Loading map…");
    map = await initMap(overlay, target);

    // Target marker, blue to match the selection map's pin. Hidden during the
    // zoom; revealed only for the final settled frame (and the held frames).
    marker = new maplibregl.Marker({ color: "#2f81f7" })
      .setLngLat([target.lng, target.lat])
      .addTo(map);
    marker.getElement().style.display = "none";

    // 2. Pipe the capture stream into a hidden video we can sample from.
    video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.srcObject = stream;
    Object.assign(video.style, { position: "fixed", left: "-99999px", top: "0" });
    document.body.appendChild(video);
    await video.play();
    await waitForVideo(video);

    // Sample canvas sized to the gif output, preserving capture aspect ratio.
    const vw = video.videoWidth || cfg.width;
    const vh = video.videoHeight || cfg.height;
    const outW = cfg.gifWidth;
    const outH = Math.round((vh / vw) * outW);
    const sample = document.createElement("canvas");
    sample.width = outW;
    sample.height = outH;
    const sctx = sample.getContext("2d");

    // 3. Step the camera one frame at a time. Intermediate frames are sampled
    //    right after the map paints (no tile wait) — during a fast zoom,
    //    partially-loaded tiles aren't noticeable. Only the final full-zoom
    //    frame waits for tiles to load + settle so the resting shot is sharp.
    const grab = () => {
      sctx.drawImage(video, 0, 0, outW, outH);
      frames.push(sctx.getImageData(0, 0, outW, outH));
    };
    const n = totalFrames();
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 1 : i / (n - 1);
      const zoom = cfg.startZoom + (endZoom - cfg.startZoom) * easeInOutCubic(t);

      if (i === n - 1) {
        marker.getElement().style.display = ""; // reveal the pin at the end
        await gotoZoom(map, zoom); // final frame: wait for tiles + a paint
        await wait(cfg.settleMs); // let the live capture stream catch up
      } else {
        await paintZoom(map, zoom); // intermediate: jump + a paint only
      }

      grab();
      onStatus(`Capturing frame ${i + 1}/${n}…`);
    }

    // Hold the final settled frame so the GIF rests on the destination.
    const last = frames[frames.length - 1];
    for (let h = 0; h < cfg.endHoldFrames && last; h++) frames.push(last);

    // Capture done — stop sharing before the (potentially slow) encode.
    stream.getTracks().forEach((tr) => tr.stop());

    // Show the loading overlay over the frozen capture stage while encoding.
    if (loaderEl) {
      if (loaderText) loaderText.textContent = "Generating GIF…";
      loaderEl.classList.remove("hidden");
    }

    // 4. Encode to GIF in a web worker. Mirror progress to both the page status
    //    and the loader text (the status line is hidden behind the overlay).
    const blob = await encodeGif(frames, outW, outH, (msg) => {
      onStatus(msg);
      if (loaderText) loaderText.textContent = msg;
    });
    const url = URL.createObjectURL(blob);
    return { blob, url, width: outW, height: outH };
  } finally {
    // 5. Always release the stream, DOM, and frame buffers.
    cleanup();
  }
}

function initMap(container, target) {
  return new Promise((resolve, reject) => {
    const map = new maplibregl.Map({
      container,
      style: MAP_STYLE,
      center: [target.lng, target.lat],
      zoom: cfg.startZoom,
      interactive: false,
      attributionControl: false,
      fadeDuration: 0,
    });
    map.on("load", () => resolve(map));
    map.on("error", (e) =>
      console.warn("map error:", (e && e.error && e.error.message) || e)
    );
    setTimeout(() => reject(new Error("Map failed to load in time")), 20000);
  });
}

// Jump to a zoom level and resolve once tiles are loaded and a frame has been
// painted (double rAF guarantees a paint happened). Used for the final frame.
function gotoZoom(map, zoom) {
  return new Promise((resolve) => {
    map.jumpTo({ zoom });
    map.once("idle", () =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );
  });
}

// Jump to a zoom level and resolve after a paint, WITHOUT waiting for tiles to
// load. Used for intermediate frames so the zoom captures fast.
function paintZoom(map, zoom) {
  return new Promise((resolve) => {
    map.jumpTo({ zoom });
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });
}

function waitForVideo(video) {
  if (video.readyState >= 2 && video.videoWidth) return Promise.resolve();
  return new Promise((resolve) => {
    video.addEventListener("loadeddata", () => resolve(), { once: true });
  });
}

function encodeGif(frames, width, height, onStatus) {
  return new Promise((resolve, reject) => {
    onStatus("Encoding GIF…");
    const gif = new GIF({
      workers: 2,
      quality: cfg.quality,
      globalPalette: cfg.globalPalette,
      dither: cfg.dither,
      width,
      height,
      workerScript: "vendor/gif.worker.js",
    });
    const delay = Math.round(1000 / cfg.fps);
    for (const frame of frames) gif.addFrame(frame, { delay, copy: true });
    gif.on("progress", (p) => onStatus(`Encoding GIF… ${Math.round(p * 100)}%`));
    gif.on("finished", (blob) => resolve(blob));
    gif.on("abort", () => reject(new Error("GIF encoding aborted")));
    gif.render();
  });
}
