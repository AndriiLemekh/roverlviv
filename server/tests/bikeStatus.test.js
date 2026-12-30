import { describe, expect, it, vi } from 'vitest';
import { canChangeStatus } from '../src/services/bikeStatus.service.js';

vi.mock('../src/lib/supabase.js', () => ({ supabase: {} }));

const STATUSES = ['available', 'reserved', 'in_use', 'maintenance'];
const ALLOWED = [
  'available -> reserved',
  'available -> in_use',
  'reserved -> in_use',
  'reserved -> available',
  'in_use -> available',
];

const allChanges = STATUSES.flatMap((from) => STATUSES.map((to) => [from, to]));

describe('canChangeStatus', () => {
  it.each(allChanges)('%s -> %s', (from, to) => {
    expect(canChangeStatus(from, to)).toBe(ALLOWED.includes(`${from} -> ${to}`));
  });
});
