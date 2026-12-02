// Haversine distance in km
export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

// Normalize a distance to 0..1 score; closer = higher.
// maxDistKm is the radius beyond which score approaches 0.
export function distanceScore(km, maxDistKm = 100) {
  return Math.max(0, 1 - km / maxDistKm)
}
