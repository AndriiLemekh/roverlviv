import { apiRequest } from './client.js';

export function getStations() {
  return apiRequest('/stations');
}

export function getStation(id) {
  return apiRequest(`/stations/${id}`);
}

// `bikeType` is 'all', 'classic' or 'electric'.
export function getNearestStations({ lat, lng }, bikeType) {
  const params = new URLSearchParams({ lat, lng });
  if (bikeType !== 'all') params.set('type', bikeType);

  return apiRequest(`/stations/nearest?${params}`);
}
