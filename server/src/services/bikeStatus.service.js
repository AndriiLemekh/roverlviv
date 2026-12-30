import { getData } from '../lib/database.js';
import { HttpError } from '../lib/httpError.js';
import { supabase } from '../lib/supabase.js';

// State machine of a bike. Only an admin can move a bike to maintenance and back.
const ALLOWED_CHANGES = {
  available: ['reserved', 'in_use'],
  reserved: ['in_use', 'available'],
  in_use: ['available'],
  maintenance: [],
};

export function canChangeStatus(from, to) {
  return ALLOWED_CHANGES[from].includes(to);
}

/*
 * The condition on the current status makes the change safe when two users act at the same time:
 * the database updates the row only for the first of them, the second one gets 0 rows.
 */
export async function changeBikeStatus(bikeId, from, to, { stationId } = {}) {
  if (!canChangeStatus(from, to)) {
    throw new Error(`Bike status cannot change from ${from} to ${to}`);
  }

  const changes = { status: to };
  if (stationId !== undefined) changes.station_id = stationId;

  const updatedRows = getData(
    await supabase.from('bikes').update(changes).eq('id', bikeId).eq('status', from).select('id'),
  );

  if (updatedRows.length === 0) {
    throw new HttpError(409, 'BIKE_NOT_AVAILABLE', `Bike ${bikeId} is not ${from} any more`);
  }
}
