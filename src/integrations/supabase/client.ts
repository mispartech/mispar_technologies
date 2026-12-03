import { createClient } from '@supabase/supabase-js';

// The Supabase project the backend verifies tokens against (project "udna").
// Same project and fallbacks as the school app (school_mispar_technologies);
// the anon key is a public, client-safe key.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://udnafwlitemfmyrazlzl.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVkbmFmd2xpdGVtZm15cmF6bHpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEzNzMyMDUsImV4cCI6MjA5Njk0OTIwNX0.YuhaNyWfRHQNq7g39nZBm5m2ou8h0YyEZrgZjry5CaM';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  },
});
