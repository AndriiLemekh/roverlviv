import { getData, isUniqueViolation } from '../lib/database.js';
import { HttpError } from '../lib/httpError.js';
import { supabase } from '../lib/supabase.js';
import {
  createAlreadyActiveError,
  findActiveReservation,
  findActiveTrip,
} from './active.service.js';
import { changeBikeStatus } from './bikeStatus.service.js';
import { getRentableBike } from './bikes.service.js';
import { expireReservations } from './expiration.service.js';

const RESERVATION_MINUTES = 15;

async function insertReservation(userId, bike) {
  const expiresAt = new Date(Date.now() + RESERVATION_MINUTES * 60 * 1000);

  const result = await supabase
    .from('reservations')
    .insert({
      user_id: userId,
      bike_id: bike.id,
      station_id: bike.station_id,
      expires_at: expiresAt.toISOString(),
    })
    .select('id')
    .single();

  if (isUniqueViolation(result.error)) throw createAlreadyActiveError();
  return getData(result);
}

export async function createReservation(userId, bikeId) {
  await expireReservations();

  if ((await findActiveReservation(userId)) || (await findActiveTrip(userId))) {
    throw createAlreadyActiveError();
  }

  const bike = await getRentableBike(bikeId);
  await changeBikeStatus(bikeId, 'available', 'reserved');

  try {
    return await insertReservation(userId, bike);
  } catch (error) {
    await changeBikeStatus(bikeId, 'reserved', 'available');
    throw error;
  }
}

// Closes an active reservation: 'cancelled' by the user or 'converted' to a trip.
export async function closeReservation(userId, reservationId, status) {
  const reservation = getData(
    await supabase
      .from('reservations')
      .update({ status })
      .eq('id', reservationId)
      .eq('user_id', userId)
      .eq('status', 'active')
      .select('bike_id')
      .maybeSingle(),
  );

  if (!reservation) {
    throw new HttpError(409, 'RESERVATION_NOT_ACTIVE', 'There is no such active reservation');
  }

  return reservation;
}

export async function cancelReservation(userId, reservationId) {
  await expireReservations();

  const reservation = await closeReservation(userId, reservationId, 'cancelled');
  await changeBikeStatus(reservation.bike_id, 'reserved', 'available');
}
