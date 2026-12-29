import { HttpError } from '../lib/httpError.js';
import { supabase } from '../lib/supabase.js';

export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'UNAUTHORIZED', 'Authentication is required');
  }

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    throw new HttpError(401, 'UNAUTHORIZED', 'The token is invalid or expired');
  }

  req.user = { id: data.user.id, email: data.user.email };
  next();
}
