import { getData, isUniqueViolation } from '../lib/database.js';
import { HttpError } from '../lib/httpError.js';
import { supabase } from '../lib/supabase.js';
import {
  createAlreadyActiveError,
  findActiveReservation,
  findActiveTrip,
  secondsBetween,
} from './active.service.js';
import { getRentableBike } from './bikes.service.js';
import { changeBikeStatus } from './bikeStatus.service.js';
import { toBikeType } from './bikeTypes.service.js';
import { expireReservations } from './expiration.service.js';
import { calculateTripCost } from './pricing.service.js';
import { closeReservation } from './reservations.service.js';

async function insertTrip(userId, bike) {
  const result = await supabase
    .from('trips')
    .insert({
      user_id: userId,
      bike_id: bike.id,
      start_station_id: bike.station_id,
      started_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (isUniqueViolation(result.error)) throw createAlreadyActiveError();
  return getData(result);
}

// Starts a trip with an available bike or with the bike the user has reserved.
export async function startTrip(userId, bikeId) {
  await expireReservations();

  const reservation = await findActiveReservation(userId);
  const hasAnotherBike = reservation && reservation.bike_id !== bikeId;

  if (hasAnotherBike || (await findActiveTrip(userId))) {
    throw createAlreadyActiveError();
  }

  const bike = await getRentableBike(bikeId);

  if (reservation) {
    await closeReservation(userId, reservation.id, 'converted');
  }
  await changeBikeStatus(bikeId, reservation ? 'reserved' : 'available', 'in_use', {
    stationId: null,
  });

  try {
    return await insertTrip(userId, bike);
  } catch (error) {
    await changeBikeStatus(bikeId, 'in_use', 'available', { stationId: bike.station_id });
    throw error;
  }
}

// A bike in use has no station, so every bike listed at the station takes a dock.
async function checkFreeDock(stationId) {
  const station = getData(
    await supabase
      .from('stations')
      .select('capacity, bikes(id)')
      .eq('id', stationId)
      .eq('is_active', true)
      .maybeSingle(),
  );

  if (!station || station.bikes.length >= station.capacity) {
    throw new HttpError(409, 'STATION_FULL', `Station ${stationId} is closed or has no free docks`);
  }
}

export async function endTrip(userId, tripId, stationId) {
  const trip = await findActiveTrip(userId);

  if (trip?.id !== tripId) {
    throw new HttpError(409, 'TRIP_NOT_ACTIVE', 'There is no such active trip');
  }

  await checkFreeDock(stationId);

  const endedAt = new Date().toISOString();
  const cost = calculateTripCost(
    secondsBetween(trip.started_at, endedAt),
    toBikeType(trip.bikes.bike_types),
  );

  const completedTrip = getData(
    await supabase
      .from('trips')
      .update({
        status: 'completed',
        end_station_id: stationId,
        ended_at: endedAt,
        duration_minutes: cost.billableMinutes,
        cost: cost.total,
      })
      .eq('id', tripId)
      .eq('status', 'active')
      .select('id')
      .maybeSingle(),
  );

  if (!completedTrip) {
    throw new HttpError(409, 'TRIP_NOT_ACTIVE', 'The trip has already ended');
  }

  await changeBikeStatus(trip.bike_id, 'in_use', 'available', { stationId });

  return { id: tripId, startedAt: trip.started_at, endedAt, cost };
}
