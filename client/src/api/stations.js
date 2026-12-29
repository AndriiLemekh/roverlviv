import { apiRequest } from './client.js';

export function getStations() {
  return apiRequest('/stations');
}

export function getStation(id) {
  return apiRequest(`/stations/${id}`);
}
