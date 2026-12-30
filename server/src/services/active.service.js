import { getData } from '../lib/database.js';
import { HttpError } from '../lib/httpError.js';
import { supabase } from '../lib/supabase.js';
import { toBikeType } from './bikeTypes.service.js';
import { expireReservations } from './expiration.service.js';
import { calculateTripCost } from './pricing.service.js';

const BIKE = 'bikes(id, code, battery_level, bike_types(*))';
const STATION_FIELDS = '(id, name_en, name_uk, address)';

export async function findActiveReservation(userId) {
  return getData(
    await supabase
      .from('reservations')
      .select(`*, ${BIKE}, station:stations${STATION_FIELDS}`)
      .eq('user_id', userId)
      .eq('status', 'active')
      .maybeSingle(),
  );
}

export async function findActiveTrip(userId) {
  return getData(
    await supabase
      .from('trips')
      .select(`*, ${BIKE}, station:stations!trips_start_station_id_fkey${STATION_FIELDS}`)
      .eq('user_id', userId)
      .eq('status', 'active')
      .maybeSingle(),
  );
}

export function secondsBetween(start, end) {
  return Math.max(0, (new Date(end) - new Date(start)) / 1000);
}

function toBike(row) {
  return {
    id: row.id,
    code: row.code,
    type: row.bike_types.code,
    batteryLevel: row.battery_level,
  };
}

function toStation(row) {
  return { id: row.id, nameEn: row.name_en, nameUk: row.name_uk, address: row.address };
}

function toReservation(row, now) {
  return {
    id: row.id,
    bike: toBike(row.bikes),
    station: toStation(row.station),
    secondsLeft: Math.ceil(secondsBetween(now, row.expires_at)),
  };
}

function toTrip(row, now) {
  const elapsedSeconds = Math.floor(secondsBetween(row.started_at, now));

  return {
    id: row.id,
    bike: toBike(row.bikes),
    startStation: toStation(row.station),
    elapsedSeconds,
    currentCost: calculateTripCost(elapsedSeconds, toBikeType(row.bikes.bike_types)).total,
  };
}

export async function getActive(userId) {
  await expireReservations();

  const [reservation, trip] = await Promise.all([
    findActiveReservation(userId),
    findActiveTrip(userId),
  ]);
  const now = new Date();

  return {
    reservation: reservation && toReservation(reservation, now),
    trip: trip && toTrip(trip, now),
  };
}

export function createAlreadyActiveError() {
  return new HttpError(409, 'ALREADY_ACTIVE', 'The user already has a reservation or a trip');
}
