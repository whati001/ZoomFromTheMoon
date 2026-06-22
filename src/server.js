// Minimal static file server for local development.
//
// The app is now fully client-side: selection, geocoding, the MapLibre zoom,
// screen capture (getDisplayMedia), and GIF encoding all run in the browser.
// There is no generation endpoint. This server only serves the static files in
// public/, so the app can equally be hosted on any static host.

import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(express.static(path.join(__dirname, "..", "public")));

app.listen(config.port, () => {
  console.log(`satellite-gif (static) listening on http://localhost:${config.port}`);
});
