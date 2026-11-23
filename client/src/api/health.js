import { apiGet } from './client.js';

export function getHealth() {
  return apiGet('/health');
}
