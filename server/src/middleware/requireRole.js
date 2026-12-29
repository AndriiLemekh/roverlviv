import { getData } from '../lib/database.js';
import { HttpError } from '../lib/httpError.js';
import { supabase } from '../lib/supabase.js';

// Must run after requireAuth, which sets req.user.
export function requireRole(role) {
  return async function checkRole(req, res, next) {
    const profile = getData(
      await supabase.from('profiles').select('role').eq('id', req.user.id).maybeSingle(),
    );

    if (profile?.role !== role) {
      throw new HttpError(403, 'FORBIDDEN', `This action requires the ${role} role`);
    }

    next();
  };
}
