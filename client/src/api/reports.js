import { apiRequest } from './client.js';

export function createReport({ bikeCode, category, description }) {
  return apiRequest('/reports', { method: 'POST', body: { bikeCode, category, description } });
}

export function getMyReports() {
  return apiRequest('/reports/mine');
}
