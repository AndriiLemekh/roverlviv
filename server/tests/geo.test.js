import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { supabase } from '../src/lib/supabase.js';
import { findNearestStations, haversineDistance } from '../src/services/geo.service.js';
import { fakeQuery } from './helpers/fakeQuery.js';

vi.mock('../src/lib/supabase.js', () => ({ supabase: { from: vi.fn() } }));
vi.mock('../src/services/expiration.service.js', () => ({ expireReservations: vi.fn() }));

const lviv = { lat: 49.8419, lng: 24.0315 };
const kyiv = { lat: 50.4501, lng: 30.5234 };

describe('haversineDistance', () => {
  it('is 0 for the same point', () => {
    expect(haversineDistance(lviv, lviv)).toBe(0);
  });

  it('is about 111.19 km for one degree of latitude', () => {
    expect(haversineDistance({ lat: 49, lng: 24 }, { lat: 50, lng: 24 })).toBeCloseTo(111.19, 1);
  });

  it('gets shorter for one degree of longitude further from the equator', () => {
    const atEquator = haversineDistance({ lat: 0, lng: 24 }, { lat: 0, lng: 25 });
    const inLviv = haversineDistance({ lat: 49.84, lng: 24 }, { lat: 49.84, lng: 25 });

    expect(atEquator).toBeCloseTo(111.19, 1);
    expect(inLviv).toBeCloseTo(71.7, 1);
  });

  it('is about 470 km between Lviv and Kyiv in both directions', () => {
    const distance = haversineDistance(lviv, kyiv);

    expect(distance).toBeGreaterThan(460);
    expect(distance).toBeLessThan(475);
    expect(haversineDistance(kyiv, lviv)).toBeCloseTo(distance, 9);
  });

  it('is half of the circumference for opposite points', () => {
    expect(haversineDistance({ lat: 0, lng: 0 }, { lat: 0, lng: 180 })).toBeCloseTo(
      Math.PI * 6371,
      3,
    );
  });
});

describe('findNearestStations', () => {
  // The bigger the difference of latitude, the further the station is from Lviv.
  function createStation(id, latDifference, classic, electric) {
    return {
      id,
      lat: lviv.lat + latDifference,
      lng: lviv.lng,
      availableBikes: { classic, electric, total: classic + electric },
    };
  }

  const stations = [
    createStation(1, 0.04, 2, 0),
    createStation(2, 0.01, 0, 0),
    createStation(3, 0.02, 1, 1),
    createStation(4, -0.03, 0, 3),
    createStation(5, 0.05, 1, 1),
  ];

  function findIds(...args) {
    return findNearestStations(...args).map((station) => station.id);
  }

  it('returns 3 nearest stations that have bikes, sorted by distance', () => {
    expect(findIds(stations, lviv)).toEqual([3, 4, 1]);
  });

  it('counts only bikes of the given type', () => {
    expect(findIds(stations, lviv, 'classic')).toEqual([3, 1, 5]);
    expect(findIds(stations, lviv, 'electric')).toEqual([3, 4, 5]);
  });

  it('adds the distance to every station', () => {
    expect(findNearestStations(stations, lviv)[0].distanceKm).toBeCloseTo(2.22, 2);
  });

  it('returns fewer stations when there are not enough', () => {
    expect(findIds(stations.slice(0, 3), lviv)).toEqual([3, 1]);
    expect(findIds([stations[1]], lviv)).toEqual([]);
  });
});

describe('GET /api/stations/nearest', () => {
  const app = createApp();

  function createRow(id, lat) {
    const bike = { id, status: 'available', battery_level: null, bike_types: { code: 'classic' } };
    return { id, lat, lng: 24.03, capacity: 5, bikes: [bike] };
  }

  beforeEach(() => {
    vi.clearAllMocks();
    supabase.from.mockReturnValue(
      fakeQuery({ data: [createRow(1, 49.9), createRow(2, 49.85)], error: null }),
    );
  });

  it('returns stations sorted by distance', async () => {
    const res = await request(app).get('/api/stations/nearest?lat=49.84&lng=24.03');

    expect(res.status).toBe(200);
    expect(res.body.map((station) => station.id)).toEqual([2, 1]);
    expect(res.body[0].distanceKm).toBeCloseTo(1.11, 2);
  });

  it('filters by the bike type', async () => {
    const res = await request(app).get('/api/stations/nearest?lat=49.84&lng=24.03&type=electric');

    expect(res.body).toEqual([]);
  });

  it.each([
    '',
    '?lat=49.84',
    '?lat=&lng=24.03',
    '?lat=abc&lng=24.03',
    '?lat=91&lng=24.03',
    '?lat=49.84&lng=181',
    '?lat=49.84&lng=24.03&type=cargo',
  ])('returns 400 for "%s"', async (query) => {
    const res = await request(app).get(`/api/stations/nearest${query}`);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
