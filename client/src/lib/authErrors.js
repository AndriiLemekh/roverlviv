const ERROR_CODES = {
  invalid_credentials: 'INVALID_CREDENTIALS',
  user_already_exists: 'EMAIL_TAKEN',
  email_exists: 'EMAIL_TAKEN',
  email_address_invalid: 'INVALID_EMAIL',
  weak_password: 'WEAK_PASSWORD',
  over_request_rate_limit: 'TOO_MANY_REQUESTS',
};

// Converts a Supabase Auth error to an error with our code, which ErrorMessage can translate.
export function toAppError(authError) {
  const isNetworkError = authError.name === 'AuthRetryableFetchError';

  const error = new Error(authError.message);
  error.code = isNetworkError ? 'NETWORK_ERROR' : (ERROR_CODES[authError.code] ?? 'UNKNOWN');
  return error;
}
