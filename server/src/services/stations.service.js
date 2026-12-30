import { getData } from '../lib/database.js';
import { HttpError } from '../lib/httpError.js';
import { supabase } from '../lib/supabase.js';
import { expireReservations } from './expiration.service.js';

// Loads each station together with its bikes and the type code of every bike.
const STATION_WITH_BIKES = '*, bikes(id, code, status, battery_level, bike_types(code))';

export function countAvailableBikes(bikes) {
  const available = bikes.filter((bike) => bike.status === 'available');
  const classic = available.filter((bike) => bike.type === 'classic').length;
  const electric = available.filter((bike) => bike.type === 'electric').length;

  return { classic, electric, total: classic + electric };
}

function toBike(row) {
  return {
    id: row.id,
    code: row.code,
    type: row.bike_types.code,
    status: row.status,
    batteryLevel: row.battery_level,
  };
}

function toStation(row, bikes) {
  return {
    id: row.id,
    nameEn: row.name_en,
    nameUk: row.name_uk,
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    capacity: row.capacity,
    freeDocks: row.capacity - bikes.length,
    availableBikes: countAvailableBikes(bikes),
  };
}

export async function getActiveStations() {
  await expireReservations();

  const rows = getData(
    await supabase.from('stations').select(STATION_WITH_BIKES).eq('is_active', true).order('id'),
  );

  return rows.map((row) => toStation(row, row.bikes.map(toBike)));
}

export async function getStationById(id) {
  await expireReservations();

  const row = getData(
    await supabase
      .from('stations')
      .select(STATION_WITH_BIKES)
      .eq('id', id)
      .eq('is_active', true)
      .order('code', { referencedTable: 'bikes' })
      .maybeSingle(),
  );

  if (!row) {
    throw new HttpError(404, 'STATION_NOT_FOUND', `Station ${id} not found`);
  }

  const bikes = row.bikes.map(toBike);
  return { ...toStation(row, bikes), bikes };
}
