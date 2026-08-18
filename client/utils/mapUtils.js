// ============================================================
// mapUtils.js — Pure math utility functions for maps
// No library needed. All standard geo math.
// ============================================================

/**
 * Haversine formula — calculates straight-line distance
 * between two GPS coordinates (lat/lng pairs).
 * Returns distance in KILOMETERS.
 *
 * Used for: "Show me responders within 5km"
 */
export function getDistanceKm(coord1, coord2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(coord2.lat - coord1.lat);
  const dLng = toRad(coord2.lng - coord1.lng);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(coord1.lat)) *
      Math.cos(toRad(coord2.lat)) *
      Math.sin(dLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Format distance for display
 * e.g. 0.4 → "400 m"
 *      2.3 → "2.3 km"
 */
export function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

/**
 * Filter a list of responders to only those within radius
 * @param {Array} responders - [{ id, location: { lat, lng } }]
 * @param {Object} center - { lat, lng }
 * @param {number} radiusKm
 */
export function getNearbyResponders(responders, center, radiusKm = 5) {
  return responders
    .map((r) => ({
      ...r,
      distance: getDistanceKm(center, r.location),
    }))
    .filter((r) => r.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance); // closest first
}

/**
 * Get Google Maps URL to open in browser/app
 */
export function getGoogleMapsLink(lat, lng) {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

/**
 * Get Google Maps directions URL
 */
export function getDirectionsLink(fromLat, fromLng, toLat, toLng) {
  return `https://www.google.com/maps/dir/${fromLat},${fromLng}/${toLat},${toLng}`;
}