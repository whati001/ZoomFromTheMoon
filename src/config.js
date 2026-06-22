// Central configuration for the space-to-address zoom prototype.
// Tweak these to trade off quality vs. render time / file size.

export const config = {
  // Output frame size (px). 1280x720 = 720p.
  width: 1280,
  height: 720,

  // Animation timing.
  fps: 24,
  durationSec: 6, // total frames = fps * durationSec

  // Camera path. Zoom is a MapLibre zoom level: lower = further out.
  // ~2.2 shows most of the globe; ~14 is the deepest the free EOX Sentinel-2
  // imagery stays reasonably sharp (it's ~10 m/px). Raise for a closer end
  // frame, but expect it to look soft/upscaled.
  startZoom: 2.2,
  endZoom: 20,

  // GIF output width (px). Smaller keeps the GIF file size manageable.
  // Height is derived to preserve aspect ratio.
  gifWidth: 640,

  // Nominatim politeness: minimum gap between geocode requests (ms),
  // and a User-Agent identifying this app (required by their policy).
  nominatimMinIntervalMs: 1100,
  nominatimUserAgent: "satellite-gif-prototype/0.1 (contact: whati001@outlook.com)",

  // HTTP server port.
  port: 3000,
};

export const totalFrames = () => Math.round(config.fps * config.durationSec);
