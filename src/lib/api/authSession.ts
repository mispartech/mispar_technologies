/**
 * Auth readiness gate for API requests (copied from the school app).
 *
 * Supabase restores its session asynchronously; a request fired during that
 * window would go out without a token. getAccessToken() waits for restoration
 * so "no token" always means "signed out", never "not restored yet".
 */

import { supabase } from '@/integrations/supabase/client';

let resolveReady: (() => void) | null = null;
let ready = false;

const readyPromise: Promise<void> = new Promise<void>((resolve) => {
  resolveReady = resolve;
});

const markReady = () => {
  if (ready) return;
  ready = true;
  resolveReady?.();
};

supabase.auth.onAuthStateChange(() => markReady());
supabase.auth.getSession().then(() => markReady()).catch(() => markReady());
// Never hang forever if the SDK misbehaves.
setTimeout(markReady, 5000);

export const waitForAuthReady = () => (ready ? Promise.resolve() : readyPromise);

/** The current access token, or null when signed out. */
export async function getAccessToken(): Promise<string | null> {
  await waitForAuthReady();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}
