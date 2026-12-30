import { apiRequest } from './client.js';

export function createReservation(bikeId) {
  return apiRequest('/reservations', { method: 'POST', body: { bikeId } });
}

export function cancelReservation(id) {
  return apiRequest(`/reservations/${id}`, { method: 'DELETE' });
}
