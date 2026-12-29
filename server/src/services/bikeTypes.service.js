import { getData } from '../lib/database.js';
import { supabase } from '../lib/supabase.js';

function toBikeType(row) {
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
