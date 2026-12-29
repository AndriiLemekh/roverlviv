import { apiRequest } from './client.js';

export function getStations() {
  return apiRequest('/stations');
}
