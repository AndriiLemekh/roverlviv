import { expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { supabase } from '../src/lib/supabase.js';
import { fakeQuery } from './helpers/fakeQuery.js';

vi.mock('../src/lib/supabase.js', () => ({ supabase: { from: vi.fn() } }));

it('GET /api/bike-types returns the tariffs', async () => {
  const row = {
    id: 1,
    code: 'classic',
    name_en: 'Classic bike',
    name_uk: 'Класичний велосипед',
    unlock_fee: 10,
    price_per_minute: 1,
    daily_cap: 300,
  };
  supabase.from.mockReturnValue(fakeQuery({ data: [row], error: null }));

  const res = await request(createApp()).get('/api/bike-types');

  expect(res.status).toBe(200);
  expect(res.body).toEqual([
    {
      id: 1,
      code: 'classic',
      nameEn: 'Classic bike',
      nameUk: 'Класичний велосипед',
      unlockFee: 10,
      pricePerMinute: 1,
      dailyCap: 300,
    },
  ]);
});
