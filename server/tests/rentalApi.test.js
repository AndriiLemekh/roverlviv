import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { supabase } from '../src/lib/supabase.js';
import { createRentalDatabase } from './helpers/fakeDatabase.js';

vi.mock('../src/lib/supabase.js', () => ({
  supabase: { from: vi.fn(), auth: { getUser: vi.fn() } },
}));

const app = createApp();

// The test token is the id of the user.
function send(method, path, user, body) {
  return request(app)[method](`/api${path}`).set('Authorization', `Bearer ${user}`).send(body);
}

beforeEach(() => {
  supabase.from.mockImplementation(createRentalDatabase().from);
  supabase.auth.getUser.mockImplementation(async (token) => ({
    data: { user: { id: token, email: `${token}@example.com` } },
    error: null,
  }));
});

describe('rental API', () => {
  it('goes through reservation, trip and payment', async () => {
    const reservation = await send('post', '/reservations', 'ann', { bikeId: 1 });
    expect(reservation.status).toBe(201);

    const trip = await send('post', '/trips/start', 'ann', { bikeId: 1 });
    expect(trip.status).toBe(201);

    const active = await send('get', '/me/active', 'ann');
    expect(active.body.reservation).toBeNull();
    expect(active.body.trip.id).toBe(trip.body.id);

    const result = await send('post', `/trips/${trip.body.id}/end`, 'ann', { stationId: 2 });
    expect(result.status).toBe(200);
    expect(result.body.cost.total).toBe(11);
  });

  it('cancels a reservation', async () => {
    const { body } = await send('post', '/reservations', 'ann', { bikeId: 1 });

    expect((await send('delete', `/reservations/${body.id}`, 'ann')).status).toBe(204);
    expect((await send('delete', `/reservations/${body.id}`, 'ann')).status).toBe(409);
  });

  it('returns 409 with a code when the bike is taken', async () => {
    await send('post', '/reservations', 'ann', { bikeId: 1 });
    const res = await send('post', '/reservations', 'bob', { bikeId: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('BIKE_NOT_AVAILABLE');
  });

  it.each([
    ['get', '/me/active'],
    ['post', '/reservations'],
    ['delete', '/reservations/1'],
    ['post', '/trips/start'],
    ['post', '/trips/1/end'],
  ])('%s %s requires a token', async (method, path) => {
    const res = await request(app)[method](`/api${path}`);

    expect(res.status).toBe(401);
  });

  it.each([
    ['post', '/reservations', {}],
    ['post', '/reservations', { bikeId: 'abc' }],
    ['delete', '/reservations/abc', undefined],
    ['post', '/trips/start', { bikeId: -1 }],
    ['post', '/trips/1/end', {}],
  ])('%s %s with wrong data %o returns 400', async (method, path, body) => {
    const res = await send(method, path, 'ann', body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
