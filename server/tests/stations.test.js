import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { supabase } from '../src/lib/supabase.js';
import { countAvailableBikes } from '../src/services/stations.service.js';
import { fakeQuery } from './helpers/fakeQuery.js';

vi.mock('../src/lib/supabase.js', () => ({ supabase: { from: vi.fn() } }));
vi.mock('../src/services/expiration.service.js', () => ({ expireReservations: vi.fn() }));

const app = createApp();

const stationRow = {
  id: 1,
  name_en: 'Rynok Square',
  name_uk: 'Площа Ринок',
  address: 'площа Ринок, 1',
  lat: 49.8419,
  lng: 24.0324,
  capacity: 5,
  is_active: true,
  bikes: [
    {
      id: 1,
      code: 'RL-0001',
      status: 'available',
      battery_level: null,
      bike_types: { code: 'classic' },
    },
    {
      id: 2,
      code: 'RL-0002',
      status: 'maintenance',
      battery_level: null,
      bike_types: { code: 'classic' },
    },
    {
      id: 3,
      code: 'RL-0051',
      status: 'available',
      battery_level: 80,
      bike_types: { code: 'electric' },
    },
  ],
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('countAvailableBikes', () => {
  it('counts only available bikes and splits them by type', () => {
    const bikes = [
      { type: 'classic', status: 'available' },
      { type: 'classic', status: 'reserved' },
      { type: 'electric', status: 'available' },
      { type: 'electric', status: 'available' },
      { type: 'electric', status: 'maintenance' },
    ];

    expect(countAvailableBikes(bikes)).toEqual({ classic: 1, electric: 2, total: 3 });
  });

  it('returns zeros for an empty station', () => {
    expect(countAvailableBikes([])).toEqual({ classic: 0, electric: 0, total: 0 });
  });
});

describe('GET /api/stations', () => {
  it('returns active stations with available bikes and free docks', async () => {
    const query = fakeQuery({ data: [stationRow], error: null });
    supabase.from.mockReturnValue(query);

    const res = await request(app).get('/api/stations');

    expect(res.status).toBe(200);
    expect(query.eq).toHaveBeenCalledWith('is_active', true);
    expect(res.body).toEqual([
      {
        id: 1,
        nameEn: 'Rynok Square',
        nameUk: 'Площа Ринок',
        address: 'площа Ринок, 1',
        lat: 49.8419,
        lng: 24.0324,
        capacity: 5,
        freeDocks: 2,
        availableBikes: { classic: 1, electric: 1, total: 2 },
      },
    ]);
  });

  it('returns 500 in the standard error format when the database fails', async () => {
    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    supabase.from.mockReturnValue(fakeQuery({ data: null, error: { message: 'no connection' } }));

    const res = await request(app).get('/api/stations');

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('DATABASE_ERROR');
  });
});

describe('GET /api/stations/:id', () => {
  it('returns the station with all its bikes', async () => {
    const query = fakeQuery({ data: stationRow, error: null });
    supabase.from.mockReturnValue(query);

    const res = await request(app).get('/api/stations/1');

    expect(res.status).toBe(200);
    expect(query.eq).toHaveBeenCalledWith('id', 1);
    expect(res.body.bikes).toHaveLength(3);
    expect(res.body.bikes[2]).toEqual({
      id: 3,
      code: 'RL-0051',
      type: 'electric',
      status: 'available',
      batteryLevel: 80,
    });
  });

  it('returns 404 when there is no such active station', async () => {
    const query = fakeQuery({ data: null, error: null });
    supabase.from.mockReturnValue(query);

    const res = await request(app).get('/api/stations/999');

    expect(res.status).toBe(404);
    expect(query.eq).toHaveBeenCalledWith('is_active', true);
    expect(res.body.error.code).toBe('STATION_NOT_FOUND');
  });

  it.each(['abc', '0', '-1', '1.5'])('returns 400 for the invalid id "%s"', async (id) => {
    const res = await request(app).get(`/api/stations/${id}`);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(supabase.from).not.toHaveBeenCalled();
  });
});
