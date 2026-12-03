/**
 * The hub's API client: the testable core (httpCore.ts) wired to the Supabase
 * session and the configured backend origin. Admin calls never send
 * X-Organization-ID.
 */

import { useSyncExternalStore } from 'react';
import { API_ORIGIN } from './apiConfig';
import { getAccessToken } from './authSession';
import { createApiClient } from './httpCore';

export { ApiError } from './httpCore';

export const api = createApiClient({ baseUrl: API_ORIGIN, getToken: getAccessToken });

/** True while a request is slow enough that the server is probably waking up. */
export function useServerWaking(): boolean {
  return useSyncExternalStore(api.subscribeSlow, api.isSlow, () => false);
}
