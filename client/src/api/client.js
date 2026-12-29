const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

let accessToken = null;

export function setAccessToken(token) {
  accessToken = token;
}

function createError(code, message, status) {
  const error = new Error(message);
  error.code = code;
  error.status = status;
  return error;
}

export async function apiRequest(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body && JSON.stringify(body),
    });
  } catch {
    throw createError('NETWORK_ERROR', 'The server is unreachable');
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const { code = 'UNKNOWN', message = 'Request failed' } = data?.error ?? {};
    throw createError(code, message, response.status);
  }

  return data;
}
