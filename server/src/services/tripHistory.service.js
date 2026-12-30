import { getData } from '../lib/database.js';
import { supabase } from '../lib/supabase.js';
import { toBikeSummary, toStationSummary } from './mappers.js';

const PAGE_SIZE = 10;
const TRIP_WITH_DETAILS = `*,
  bikes(id, code, battery_level, bike_types(code)),
  start_station:stations!trips_start_station_id_fkey(id, name_en, name_uk, address),
  end_station:stations!trips_end_station_id_fkey(id, name_en, name_uk, address)`;

function toCompletedTrip(row) {
  return {
    id: row.id,
    bike: toBikeSummary(row.bikes),
    startStation: toStationSummary(row.start_station),
    endStation: toStationSummary(row.end_station),
    startedAt: row.started_at,
    endedAt: row.ended_at,
    durationMinutes: row.duration_minutes,
    cost: row.cost,
  };
}

async function countCompletedTrips(userId) {
  const result = await supabase
    .from('trips')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('status', 'completed');

  getData(result);
  return result.count;
}

// Newest trips first. A page number that is too large gives the last page.
export async function getCompletedTrips(userId, requestedPage) {
  const total = await countCompletedTrips(userId);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  const firstRow = (page - 1) * PAGE_SIZE;

  const rows = getData(
    await supabase
      .from('trips')
      .select(TRIP_WITH_DETAILS)
      .eq('user_id', userId)
      .eq('status', 'completed')
      .order('started_at', { ascending: false })
      .range(firstRow, firstRow + PAGE_SIZE - 1),
  );

  return { items: rows.map(toCompletedTrip), page, totalPages, total };
}
