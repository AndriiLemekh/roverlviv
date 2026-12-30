import { apiRequest } from './client.js';

export function startTrip(bikeId) {
  return apiRequest('/trips/start', { method: 'POST', body: { bikeId } });
}

export function endTrip(id, stationId) {
  return apiRequest(`/trips/${id}/end`, { method: 'POST', body: { stationId } });
}

export function getTrips(page) {
  return apiRequest(`/trips?page=${page}`);
}
