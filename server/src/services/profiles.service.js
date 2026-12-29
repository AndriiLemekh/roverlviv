import { getData } from '../lib/database.js';
import { HttpError } from '../lib/httpError.js';
import { supabase } from '../lib/supabase.js';

export async function getProfile(userId) {
  const row = getData(
    await supabase.from('profiles').select('full_name, role').eq('id', userId).maybeSingle(),
  );

  if (!row) {
    throw new HttpError(404, 'PROFILE_NOT_FOUND', 'The user has no profile');
  }

  return { fullName: row.full_name, role: row.role };
}
