import { getData } from '../lib/database.js';
import { HttpError } from '../lib/httpError.js';
import { supabase } from '../lib/supabase.js';

export function toBikeType(row) {
  return {
    id: row.id,
    code: row.code,
    nameEn: row.name_en,
    nameUk: row.name_uk,
    unlockFee: row.unlock_fee,
    pricePerMinute: row.price_per_minute,
    dailyCap: row.daily_cap,
  };
}

export async function getBikeTypes() {
  const rows = getData(await supabase.from('bike_types').select('*').order('id'));
  return rows.map(toBikeType);
}

export async function getBikeTypeByCode(code) {
  const row = getData(await supabase.from('bike_types').select('*').eq('code', code).maybeSingle());

  if (!row) {
    throw new HttpError(404, 'BIKE_TYPE_NOT_FOUND', `Bike type ${code} not found`);
  }

  return toBikeType(row);
}
