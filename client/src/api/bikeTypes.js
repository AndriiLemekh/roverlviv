import { apiRequest } from './client.js';

export function getBikeTypes() {
  return apiRequest('/bike-types');
}
