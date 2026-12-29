import { apiRequest } from './client.js';

export function estimateCost({ bikeType, durationMinutes }) {
  return apiRequest('/pricing/estimate', { method: 'POST', body: { bikeType, durationMinutes } });
}
