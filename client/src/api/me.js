import { apiRequest } from './client.js';

export function getMe() {
  return apiRequest('/me');
}

export function getMyActive() {
  return apiRequest('/me/active');
}
