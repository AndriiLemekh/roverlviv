import { beforeEach, describe, expect, it, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import { supabase } from '../src/lib/supabase.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { requireAuth } from '../src/middleware/requireAuth.js';
import { requireRole } from '../src/middleware/requireRole.js';
import { fakeQuery } from './helpers/fakeQuery.js';

vi.mock('../src/lib/supabase.js', () => ({
  supabase: { from: vi.fn(), auth: { getUser: vi.fn() } },
}));

// A small app with protected routes that exist only in this test.
const app = express();
app.get('/protected', requireAuth, (req, res) => res.json(req.user));
app.get('/admin', requireAuth, requireRole('admin'), (req, res) => res.json({ ok: true }));
app.use(errorHandler);

function signInAs(role) {
  const user = { id: 'user-1', email: 'user@example.com' };
  supabase.auth.getUser.mockResolvedValue({ data: { user }, error: null });
  supabase.from.mockReturnValue(fakeQuery({ data: { role }, error: null }));
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe('requireAuth', () => {
  it('returns 401 without a token', async () => {
    const res = await request(app).get('/protected');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
    expect(supabase.auth.getUser).not.toHaveBeenCalled();
  });

  it('returns 401 when Supabase rejects the token', async () => {
    supabase.auth.getUser.mockResolvedValue({
      data: { user: null },
      error: { message: 'invalid JWT' },
    });

    const res = await request(app).get('/protected').set('Authorization', 'Bearer wrong');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('lets a signed-in user through and sets req.user', async () => {
    signInAs('user');

    const res = await request(app).get('/protected').set('Authorization', 'Bearer good');

    expect(res.status).toBe(200);
    expect(supabase.auth.getUser).toHaveBeenCalledWith('good');
    expect(res.body).toEqual({ id: 'user-1', email: 'user@example.com' });
  });
});

describe('requireRole', () => {
  it('returns 403 for a regular user on an admin route', async () => {
    signInAs('user');

    const res = await request(app).get('/admin').set('Authorization', 'Bearer good');

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('lets an admin through', async () => {
    signInAs('admin');

    const res = await request(app).get('/admin').set('Authorization', 'Bearer good');

    expect(res.status).toBe(200);
  });
});
