// `type` is 'all', 'classic' or 'electric'.
export function countAvailable(station, type) {
  return type === 'all' ? station.availableBikes.total : station.availableBikes[type];
}
