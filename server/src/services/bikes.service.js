import { getData } from '../lib/database.js';
import { HttpError } from '../lib/httpError.js';
import { supabase } from '../lib/supabase.js';

// Returns the bike if it stands at an open station. Its status is checked later, when it changes.
export async function getRentableBike(bikeId) {
  const bike = getData(
    await supabase
      .from('bikes')
      .select('id, station_id, stations(is_active)')
      .eq('id', bikeId)
      .maybeSingle(),
  );

  if (!bike) {
    throw new HttpError(404, 'BIKE_NOT_FOUND', `Bike ${bikeId} not found`);
  }
  if (!bike.stations?.is_active) {
    throw new HttpError(409, 'BIKE_NOT_AVAILABLE', `Bike ${bikeId} is not at an open station`);
  }

  return bike;
}

export async function getBikeByCode(code) {
  const bike = getData(await supabase.from('bikes').select('id').eq('code', code).maybeSingle());

  if (!bike) {
    throw new HttpError(404, 'BIKE_NOT_FOUND', `Bike ${code} not found`);
  }

  return bike;
}
