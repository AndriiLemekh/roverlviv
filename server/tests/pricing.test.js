import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { supabase } from '../src/lib/supabase.js';
import { calculateTripCost } from '../src/services/pricing.service.js';
import { fakeQuery } from './helpers/fakeQuery.js';

vi.mock('../src/lib/supabase.js', () => ({ supabase: { from: vi.fn() } }));

const classic = { unlockFee: 10, pricePerMinute: 1, dailyCap: 300 };
const electric = { unlockFee: 20, pricePerMinute: 2.5, dailyCap: 750 };

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe('calculateTripCost', () => {
  it.each([
    ['0 seconds is billed as 1 minute', 0, 1, 11],
    ['59 seconds', 59, 1, 11],
    ['exactly 1 minute', MINUTE, 1, 11],
    ['61 seconds is rounded up to 2 minutes', 61, 2, 12],
    ['exactly at the daily cap', 5 * HOUR, 300, 310],
    ['1 minute over the daily cap', 5 * HOUR + MINUTE, 301, 310],
    ['1 minute less than a day', DAY - MINUTE, 1439, 310],
    ['exactly 1 day', DAY, 1440, 310],
    ['1 day and 1 minute', DAY + MINUTE, 1441, 311],
    ['26 hours', 26 * HOUR, 1560, 430],
    ['1 day and 10 hours reaches the cap twice', DAY + 10 * HOUR, 2040, 610],
    ['7 days', 7 * DAY, 10080, 2110],
  ])('classic: %s', (name, seconds, billableMinutes, total) => {
    const result = calculateTripCost(seconds, classic);

    expect(result.billableMinutes).toBe(billableMinutes);
    expect(result.total).toBe(total);
  });

  it('uses the tariff of the bike type', () => {
    expect(calculateTripCost(30 * MINUTE, electric).total).toBe(95);
    expect(calculateTripCost(6 * HOUR, electric).total).toBe(770);
  });

  it('returns all parts of the cost', () => {
    expect(calculateTripCost(26 * HOUR, classic)).toEqual({
      billableMinutes: 1560,
      fullDays: 1,
      remainingMinutes: 120,
      unlockFee: 10,
      daysCost: 300,
      remainingCost: 120,
      isCapApplied: false,
      total: 430,
    });
  });

  it('marks the cap as applied only when it lowers the price', () => {
    expect(calculateTripCost(5 * HOUR, classic).isCapApplied).toBe(false);
    expect(calculateTripCost(5 * HOUR + MINUTE, classic).isCapApplied).toBe(true);
  });

  it('rounds money to 2 decimals', () => {
    const tariff = { unlockFee: 0, pricePerMinute: 0.1, dailyCap: 100 };

    expect(calculateTripCost(3 * MINUTE, tariff).total).toBe(0.3); // 0.1 * 3 = 0.30000000000000004
  });
});

describe('POST /api/pricing/estimate', () => {
  const classicRow = {
    id: 1,
    code: 'classic',
    unlock_fee: 10,
    price_per_minute: 1,
    daily_cap: 300,
  };

  function estimate(body) {
    return request(createApp()).post('/api/pricing/estimate').send(body);
  }

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the cost for the tariff from the database', async () => {
    const query = fakeQuery({ data: classicRow, error: null });
    supabase.from.mockReturnValue(query);

    const res = await estimate({ bikeType: 'classic', durationMinutes: 320 });

    expect(res.status).toBe(200);
    expect(query.eq).toHaveBeenCalledWith('code', 'classic');
    expect(res.body).toMatchObject({ billableMinutes: 320, isCapApplied: true, total: 310 });
  });

  it('returns 404 when the tariff is missing', async () => {
    supabase.from.mockReturnValue(fakeQuery({ data: null, error: null }));

    const res = await estimate({ bikeType: 'electric', durationMinutes: 10 });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('BIKE_TYPE_NOT_FOUND');
  });

  it.each([
    ['unknown bike type', { bikeType: 'cargo', durationMinutes: 10 }],
    ['negative duration', { bikeType: 'classic', durationMinutes: -1 }],
    ['fractional duration', { bikeType: 'classic', durationMinutes: 1.5 }],
    ['more than 30 days', { bikeType: 'classic', durationMinutes: 43201 }],
    ['duration as text', { bikeType: 'classic', durationMinutes: '10' }],
    ['empty body', undefined],
  ])('returns 400 for %s', async (name, body) => {
    const res = await estimate(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(supabase.from).not.toHaveBeenCalled();
  });
});
