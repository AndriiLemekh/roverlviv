import { isProduction } from '../lib/config.js';

// Express recognises an error handler by its 4 arguments, so `next` must stay in the signature.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const isServerError = status >= 500;

  if (isServerError) {
    console.error(err);
  }

  res.status(status).json({
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: isServerError && isProduction ? 'Internal server error' : err.message,
    },
  });
}
