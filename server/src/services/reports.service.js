import { getData } from '../lib/database.js';
import { supabase } from '../lib/supabase.js';
import { getBikeByCode } from './bikes.service.js';
import { toBikeSummary } from './mappers.js';

function toReport(row) {
  return {
    id: row.id,
    bike: toBikeSummary(row.bikes),
    category: row.category,
    description: row.description,
    status: row.status,
    adminComment: row.admin_comment,
    createdAt: row.created_at,
  };
}

// A report does not change the status of the bike: the admin decides what to do with it.
export async function createReport(userId, { bikeCode, category, description }) {
  const bike = await getBikeByCode(bikeCode);

  return getData(
    await supabase
      .from('malfunction_reports')
      .insert({ user_id: userId, bike_id: bike.id, category, description })
      .select('id')
      .single(),
  );
}

export async function getUserReports(userId) {
  const rows = getData(
    await supabase
      .from('malfunction_reports')
      .select('*, bikes(id, code, battery_level, bike_types(code))')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
  );

  return rows.map(toReport);
}
