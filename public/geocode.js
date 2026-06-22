// Client-side geocoding via OpenStreetMap's Nominatim service.
//
// Nominatim usage policy (https://operations.osmfoundation.org/policies/nominatim/):
//   - Max 1 request/second. We enforce a >=1.1s gap between calls.
//   - An identifying request is required. Browsers cannot set the User-Agent
//     header (it is a forbidden header), so we rely on the automatically sent
//     Referer/Origin to identify this app. Keep usage low-volume.

const BASE_URL = "https://nominatim.openstreetmap.org";
const MIN_INTERVAL_MS = 1100;

let lastRequestAt = 0;

async function throttle() {
  const wait = MIN_INTERVAL_MS - (Date.now() - lastRequestAt);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastRequestAt = Date.now();
}

/**
 * Resolve a free-form address string to coordinates.
 * @param {string} address
 * @returns {Promise<{lat:number, lng:number, displayName:string}>}
 */
export async function geocode(address) {
  if (!address || !address.trim()) {
    throw new Error("address is required");
  }

  await throttle();

  const url = new URL(`${BASE_URL}/search`);
  url.searchParams.set("q", address);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");

  const res = await fetch(url, { headers: { "Accept-Language": "en" } });
  if (!res.ok) {
    throw new Error(`Nominatim request failed: ${res.status} ${res.statusText}`);
  }

  const results = await res.json();
  if (!Array.isArray(results) || results.length === 0) {
    throw new Error(`No location found for address: "${address}"`);
  }

  const { lat, lon, display_name } = results[0];
  return { lat: Number(lat), lng: Number(lon), displayName: display_name };
}

/**
 * Resolve coordinates to a human-readable display name. Never throws: on
 * failure the coordinates are returned as the label so generation can proceed.
 * @param {number} lat
 * @param {number} lng
 * @returns {Promise<{lat:number, lng:number, displayName:string}>}
 */
export async function reverseGeocode(lat, lng) {
  const coords = { lat: Number(lat), lng: Number(lng) };
  const fallback = `${coords.lat}, ${coords.lng}`;

  try {
    await throttle();

    const url = new URL(`${BASE_URL}/reverse`);
    url.searchParams.set("lat", String(coords.lat));
    url.searchParams.set("lon", String(coords.lng));
    url.searchParams.set("format", "jsonv2");

    const res = await fetch(url, { headers: { "Accept-Language": "en" } });
    if (!res.ok) {
      throw new Error(`Nominatim reverse request failed: ${res.status} ${res.statusText}`);
    }

    const result = await res.json();
    return { ...coords, displayName: (result && result.display_name) || fallback };
  } catch (err) {
    console.error("[reverseGeocode] failed, using coordinates as label:", err);
    return { ...coords, displayName: fallback };
  }
}
