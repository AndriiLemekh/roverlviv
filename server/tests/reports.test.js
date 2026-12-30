import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { supabase } from '../src/lib/supabase.js';
import { createRentalDatabase } from './helpers/fakeDatabase.js';

vi.mock('../src/lib/supabase.js', () => ({
  supabase: { from: vi.fn(), auth: { getUser: vi.fn() } },
}));

const app = createApp();
const validReport = {
  bikeCode: 'RL-0001',
  category: 'brakes',
  description: 'The front brake does not work',
};
let db;

function sendReport(body, user = 'ann') {
  return request(app).post('/api/reports').set('Authorization', `Bearer ${user}`).send(body);
}

function getMyReports(user) {
  return request(app).get('/api/reports/mine').set('Authorization', `Bearer ${user}`);
}

beforeEach(() => {
  db = createRentalDatabase();
  supabase.from.mockImplementation(db.from);
  supabase.auth.getUser.mockImplementation(async (token) => ({
    data: { user: { id: token } },
    error: null,
  }));
});

describe('malfunction reports', () => {
  it('saves a report and shows it only to its author', async () => {
    expect((await sendReport(validReport)).status).toBe(201);

    expect((await getMyReports('ann')).body).toEqual([
      expect.objectContaining({
        bike: expect.objectContaining({ code: 'RL-0001' }),
        category: 'brakes',
        description: 'The front brake does not work',
        status: 'new',
        adminComment: null,
      }),
    ]);
    expect((await getMyReports('bob')).body).toEqual([]);
  });

  it('does not change the status of the bike', async () => {
    await sendReport(validReport);

    expect(db.tables.bikes[0].status).toBe('available');
  });

  it('accepts a bike code in lower case and with spaces', async () => {
    expect((await sendReport({ ...validReport, bikeCode: ' rl-0001 ' })).status).toBe(201);
  });

  it('returns 404 for an unknown bike', async () => {
    const res = await sendReport({ ...validReport, bikeCode: 'RL-9999' });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('BIKE_NOT_FOUND');
  });

  it.each([
    ['no bike', { bikeCode: '' }],
    ['an unknown category', { category: 'wheels' }],
    ['a short description', { description: 'broken' }],
    ['a description of spaces', { description: ' '.repeat(20) }],
    ['a too long description', { description: 'a'.repeat(1001) }],
  ])('returns 400 for %s', async (name, changes) => {
    const res = await sendReport({ ...validReport, ...changes });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('requires a token', async () => {
    expect((await request(app).post('/api/reports').send(validReport)).status).toBe(401);
    expect((await request(app).get('/api/reports/mine')).status).toBe(401);
  });
});
