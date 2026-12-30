import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { supabase } from '../src/lib/supabase.js';
import { getActive } from '../src/services/active.service.js';
import { cancelReservation, createReservation } from '../src/services/reservations.service.js';
import { endTrip, startTrip } from '../src/services/trips.service.js';
import { createRentalDatabase } from './helpers/fakeDatabase.js';

vi.mock('../src/lib/supabase.js', () => ({ supabase: { from: vi.fn() } }));

let db;

function getBike(id) {
  const { status, station_id: stationId } = db.tables.bikes.find((bike) => bike.id === id);
  return { status, stationId };
}

function waitMinutes(minutes) {
  vi.advanceTimersByTime(minutes * 60 * 1000);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-01T10:00:00Z') });
  db = createRentalDatabase();
  supabase.from.mockImplementation(db.from);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('createReservation', () => {
  it('reserves an available bike for 15 minutes', async () => {
    await createReservation('ann', 1);

    expect(getBike(1)).toEqual({ status: 'reserved', stationId: 1 });
    expect((await getActive('ann')).reservation).toMatchObject({
      bike: { id: 1, type: 'classic' },
      station: { id: 1 },
      secondsLeft: 900,
    });
  });

  it('rejects a bike that another user has reserved', async () => {
    await createReservation('ann', 1);

    await expect(createReservation('bob', 1)).rejects.toMatchObject({
      status: 409,
      code: 'BIKE_NOT_AVAILABLE',
    });
  });

  it('gives the bike to only one of two simultaneous users', async () => {
    const results = await Promise.allSettled([
      createReservation('ann', 1),
      createReservation('bob', 1),
    ]);

    expect(results.map((result) => result.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(db.tables.reservations).toHaveLength(1);
  });

  it.each([
    ['in maintenance', 3, 'BIKE_NOT_AVAILABLE'],
    ['at a closed station', 5, 'BIKE_NOT_AVAILABLE'],
    ['that does not exist', 99, 'BIKE_NOT_FOUND'],
  ])('rejects a bike %s', async (name, bikeId, code) => {
    await expect(createReservation('ann', bikeId)).rejects.toMatchObject({ code });
  });

  it('allows only one active reservation or trip', async () => {
    await createReservation('ann', 1);
    await startTrip('bob', 2);

    await expect(createReservation('ann', 4)).rejects.toMatchObject({ code: 'ALREADY_ACTIVE' });
    await expect(createReservation('bob', 4)).rejects.toMatchObject({ code: 'ALREADY_ACTIVE' });
  });

  it('frees the bike when the same user reserves two bikes at the same moment', async () => {
    const results = await Promise.allSettled([
      createReservation('ann', 1),
      createReservation('ann', 2),
    ]);

    const rejected = results.find((result) => result.status === 'rejected');
    expect(rejected.reason.code).toBe('ALREADY_ACTIVE');
    expect([getBike(1).status, getBike(2).status].sort()).toEqual(['available', 'reserved']);
  });

  it('frees the bike when the reservation cannot be saved', async () => {
    db.failInsertsInto('reservations');

    await expect(createReservation('ann', 1)).rejects.toMatchObject({ code: 'DATABASE_ERROR' });
    expect(getBike(1).status).toBe('available');
  });
});

describe('expiration of reservations', () => {
  it('keeps the reservation until 15 minutes pass', async () => {
    await createReservation('ann', 1);
    waitMinutes(14);

    expect((await getActive('ann')).reservation.secondsLeft).toBe(60);
  });

  it('frees the bike after 15 minutes', async () => {
    await createReservation('ann', 1);
    waitMinutes(16);

    expect(await getActive('ann')).toEqual({ reservation: null, trip: null });
    expect(getBike(1).status).toBe('available');
    expect(db.tables.reservations[0].status).toBe('expired');
  });

  it('lets another user take the bike after the expiration', async () => {
    await createReservation('ann', 1);
    waitMinutes(16);
    await createReservation('bob', 1);

    expect((await getActive('bob')).reservation.bike.id).toBe(1);
  });
});

describe('cancelReservation', () => {
  it('cancels the reservation and frees the bike', async () => {
    const { id } = await createReservation('ann', 1);
    await cancelReservation('ann', id);

    expect(getBike(1).status).toBe('available');
    expect(db.tables.reservations[0].status).toBe('cancelled');
  });

  it('rejects a reservation of another user', async () => {
    const { id } = await createReservation('ann', 1);

    await expect(cancelReservation('bob', id)).rejects.toMatchObject({
      status: 409,
      code: 'RESERVATION_NOT_ACTIVE',
    });
    expect(getBike(1).status).toBe('reserved');
  });

  it('rejects an expired reservation', async () => {
    const { id } = await createReservation('ann', 1);
    waitMinutes(16);

    await expect(cancelReservation('ann', id)).rejects.toMatchObject({
      code: 'RESERVATION_NOT_ACTIVE',
    });
  });
});

describe('startTrip', () => {
  it('starts without a reservation', async () => {
    await startTrip('ann', 1);

    expect(getBike(1)).toEqual({ status: 'in_use', stationId: null });
    expect((await getActive('ann')).trip).toMatchObject({ bike: { id: 1 }, elapsedSeconds: 0 });
  });

  it('converts the reservation of this bike', async () => {
    await createReservation('ann', 1);
    await startTrip('ann', 1);

    expect(getBike(1).status).toBe('in_use');
    expect(db.tables.reservations[0].status).toBe('converted');
    expect((await getActive('ann')).reservation).toBeNull();
  });

  it('rejects another bike while the user has a reservation', async () => {
    await createReservation('ann', 1);

    await expect(startTrip('ann', 2)).rejects.toMatchObject({ code: 'ALREADY_ACTIVE' });
    expect(getBike(2).status).toBe('available');
  });

  it('rejects a bike reserved by another user', async () => {
    await createReservation('ann', 1);

    await expect(startTrip('bob', 1)).rejects.toMatchObject({ code: 'BIKE_NOT_AVAILABLE' });
  });

  it('rejects a second trip', async () => {
    await startTrip('ann', 1);

    await expect(startTrip('ann', 2)).rejects.toMatchObject({ code: 'ALREADY_ACTIVE' });
  });

  it('returns the bike to its station when the trip cannot be saved', async () => {
    db.failInsertsInto('trips');

    await expect(startTrip('ann', 1)).rejects.toMatchObject({ code: 'DATABASE_ERROR' });
    expect(getBike(1)).toEqual({ status: 'available', stationId: 1 });
  });
});

describe('endTrip', () => {
  it('saves the cost and leaves the bike at the end station', async () => {
    const { id } = await startTrip('ann', 1);
    waitMinutes(30);
    expect((await getActive('ann')).trip.currentCost).toBe(40);

    const result = await endTrip('ann', id, 2);

    expect(result.cost).toMatchObject({ billableMinutes: 30, total: 40 });
    expect(getBike(1)).toEqual({ status: 'available', stationId: 2 });
    expect(db.tables.trips[0]).toMatchObject({
      status: 'completed',
      end_station_id: 2,
      duration_minutes: 30,
      cost: 40,
    });
  });

  it.each([
    ['full', 3],
    ['closed', 4],
    ['unknown', 99],
  ])('rejects a %s station and continues the trip', async (name, stationId) => {
    const { id } = await startTrip('ann', 1);

    await expect(endTrip('ann', id, stationId)).rejects.toMatchObject({
      status: 409,
      code: 'STATION_FULL',
    });
    expect((await getActive('ann')).trip.id).toBe(id);
  });

  it('rejects a trip of another user and a trip that has ended', async () => {
    const { id } = await startTrip('ann', 1);

    await expect(endTrip('bob', id, 2)).rejects.toMatchObject({ code: 'TRIP_NOT_ACTIVE' });
    await endTrip('ann', id, 2);
    await expect(endTrip('ann', id, 1)).rejects.toMatchObject({ code: 'TRIP_NOT_ACTIVE' });
  });
});
