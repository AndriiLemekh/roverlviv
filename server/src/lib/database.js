import { HttpError } from './httpError.js';

// Supabase returns errors instead of throwing them; this turns a failed query into an HTTP 500.
export function getData({ data, error }) {
  if (error) {
    throw new HttpError(500, 'DATABASE_ERROR', error.message);
  }
  return data;
}
