const EARTH_RADIUS_KM = 6371;
const NEAREST_COUNT = 3;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/*
 * Haversine formula: the shortest distance between two points on the surface of a sphere (km).
 *   a = sin²(Δlat / 2) + cos(lat1) * cos(lat2) * sin²(Δlng / 2)
 *   distance = 2 * R * asin(√a)
 */
export function haversineDistance(pointA, pointB) {
  const latA = toRadians(pointA.lat);
  const latB = toRadians(pointB.lat);
  const halfLatDifference = (latB - latA) / 2;
  const halfLngDifference = toRadians(pointB.lng - pointA.lng) / 2;

  const a =
    Math.sin(halfLatDifference) ** 2 +
    Math.cos(latA) * Math.cos(latB) * Math.sin(halfLngDifference) ** 2;

  // Rounding errors can make `a` slightly more than 1 for opposite points of the Earth.
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, a)));
}

// `bikeType` is 'classic', 'electric' or undefined for any type.
export function findNearestStations(stations, point, bikeType) {
  return stations
    .filter((station) => station.availableBikes[bikeType ?? 'total'] > 0)
    .map((station) => ({ ...station, distanceKm: haversineDistance(point, station) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, NEAREST_COUNT);
}
