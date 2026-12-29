import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Fake values: tests must never reach the real database.
    env: {
      SUPABASE_URL: 'http://localhost:1',
      SUPABASE_SECRET_KEY: 'test-key',
    },
  },
});
