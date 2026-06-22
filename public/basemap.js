// Shared ArcGIS basemap definition so the selection map (Leaflet) and the
// capture map (MapLibre) render the same imagery and can't drift.
//
// A three-layer hybrid: satellite imagery base, a transparent roads overlay,
// and a transparent labels (boundaries & places) overlay on top.
//
// Esri tile usage requires attribution and is intended for reasonable,
// interactive volume — see https://www.arcgis.com/ for terms.

const BASE = "https://server.arcgisonline.com/ArcGIS/rest/services";

export const ARCGIS = {
  // Order matters: imagery (bottom) → roads → labels (top).
  satellite: `${BASE}/World_Imagery/MapServer/tile/{z}/{y}/{x}`,
  roads: `${BASE}/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}`,
  labels: `${BASE}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`,
};

export const ESRI_ATTRIBUTION =
  "Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community";

// Native max zoom for the Esri World Imagery pyramid (256px tiles).
export const MAX_ZOOM = 19;
