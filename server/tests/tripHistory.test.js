import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { supabase } from '../src/lib/supabase.js';
import { createRentalDatabase } from './helpers/fakeDatabase.js';

vi.mock('../src/lib/supabase.js', () => ({
  supabase: { from: vi.fn(), auth: { getUser: vi.fn() } },
}));

const app = createApp();
let db;

function getTrips(query = '', user = 'ann') {
  return request(app).get(`/api/trips${query}`).set('Authorization', `Bearer ${user}`);
}

function addTrips(userId, count) {
  for (let day = 1; day <= count; day += 1) {
    const date = `2026-12-${String(day).padStart(2, '0')}`;
    db.tables.trips.push({
      id: db.tables.trips.length + 1,
      user_id: userId,
      bike_id: 1,
      status: 'completed',
      start_station_id: 1,
      end_station_id: 2,
      started_at: `${date}T10:00:00Z`,
      ended_at: `${date}T10:30:00Z`,
      duration_minutes: 30,
      cost: 40,
    });
  }
}

beforeEach(() => {
  db = createRentalDatabase();
  supabase.from.mockImplementation(db.from);
  supabase.auth.getUser.mockImplementation(async (token) => ({
    data: { user: { id: token } },
    error: null,
  }));
});

describe('GET /api/trips', () => {
  it('returns the newest trips first with all details', async () => {
    addTrips('ann', 25);

    const { status, body } = await getTrips();

    expect(status).toBe(200);
    expect(body).toMatchObject({ page: 1, totalPages: 3, total: 25 });
    expect(body.items).toHaveLength(10);
    expect(body.items[0]).toMatchObject({
      bike: { code: 'RL-0001', type: 'classic' },
      startStation: { id: 1 },
      endStation: { id: 2 },
      startedAt: '2026-12-25T10:00:00Z',
      durationMinutes: 30,
      cost: 40,
    });
  });

  it.each([
    ['the last page', '?page=3'],
    ['the last page instead of a page that is too large', '?page=99'],
  ])('returns %s', async (name, query) => {
    addTrips('ann', 25);

    const { body } = await getTrips(query);

    expect(body.page).toBe(3);
    expect(body.items).toHaveLength(5);
  });

  it('returns only completed trips of the signed-in user', async () => {
    addTrips('bob', 3);
    db.tables.trips.push({ id: 4, user_id: 'ann', bike_id: 1, status: 'active' });

    expect((await getTrips()).body).toEqual({ items: [], page: 1, totalPages: 1, total: 0 });
  });

  it.each(['?page=0', '?page=-1', '?page=abc', '?page=1.5'])(
    'returns 400 for %s',
    async (query) => {
      expect((await getTrips(query)).status).toBe(400);
    },
  );

  it('requires a token', async () => {
    expect((await request(app).get('/api/trips')).status).toBe(401);
  });
});
