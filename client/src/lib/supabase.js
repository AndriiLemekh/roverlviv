import { createClient } from '@supabase/supabase-js';

// Used only for sign up, sign in, sign out and the session. All data goes through our Express API.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);
