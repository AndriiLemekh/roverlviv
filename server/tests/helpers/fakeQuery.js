import { vi } from 'vitest';

// Imitates a Supabase query: every method returns the same query, and awaiting it gives `result`.
export function fakeQuery(result) {
  const query = {
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };

  for (const method of ['select', 'eq', 'order', 'maybeSingle']) {
    query[method] = vi.fn(() => query);
  }

  return query;
}
