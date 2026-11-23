const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export async function apiGet(path) {
  const response = await fetch(`${API_URL}${path}`);
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      body?.error?.message || `Request failed with status ${response.status}`,
    );
    error.code = body?.error?.code || 'NETWORK_ERROR';
    error.status = response.status;
    throw error;
  }

  return body;
}
