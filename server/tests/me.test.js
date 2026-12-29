import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { supabase } from '../src/lib/supabase.js';
import { fakeQuery } from './helpers/fakeQuery.js';

vi.mock('../src/lib/supabase.js', () => ({
  supabase: { from: vi.fn(), auth: { getUser: vi.fn() } },
}));

function getMe() {
  return request(createApp()).get('/api/me').set('Authorization', 'Bearer good');
}

describe('GET /api/me', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    supabase.auth.getUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'user@example.com' } },
      error: null,
    });
  });

  it('returns 401 without a token', async () => {
    const res = await request(createApp()).get('/api/me');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns the profile of the signed-in user', async () => {
    const query = fakeQuery({ data: { full_name: 'Test User', role: 'user' }, error: null });
    supabase.from.mockReturnValue(query);

    const res = await getMe();

    expect(res.status).toBe(200);
    expect(query.eq).toHaveBeenCalledWith('id', 'user-1');
    expect(res.body).toEqual({
      id: 'user-1',
      email: 'user@example.com',
      fullName: 'Test User',
      role: 'user',
    });
  });

  it('returns 404 when the profile is missing', async () => {
    supabase.from.mockReturnValue(fakeQuery({ data: null, error: null }));

    const res = await getMe();

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('PROFILE_NOT_FOUND');
  });
});
