import { HttpError } from './httpError.js';

const UNIQUE_VIOLATION = '23505';

// Supabase returns errors instead of throwing them; this turns a failed query into an HTTP 500.
export function getData({ data, error }) {
  if (error) {
    throw new HttpError(500, 'DATABASE_ERROR', error.message);
  }
  return data;
}

export function isUniqueViolation(error) {
  return error?.code === UNIQUE_VIOLATION;
}
