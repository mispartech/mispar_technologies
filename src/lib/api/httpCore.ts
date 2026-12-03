/**
 * Framework-free API client core (no Supabase/React imports, so it is unit
 * testable). `http.ts` wires it to the real token source and exposes hooks.
 *
 * Built for a backend on Render's free plan, which sleeps when idle and can
 * take 30–60 s to wake:
 *  - every attempt times out after `timeoutMs` (60 s);
 *  - a GET is retried once on a network error or a 502/503/504;
 *  - requests still running after `slowAfterMs` (4 s) mark the client "slow",
 *    so the UI can show "waking up the server…".
 *
 * Responses use the backend envelope: success `{success: true, data}` (the
 * client returns `data`), error `{success: false, error: {code, message}}`
 * (thrown as ApiError).
 */

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
}

export interface ApiClientOptions {
  baseUrl: string;
  getToken: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  slowAfterMs?: number;
  retryDelayMs?: number;
}

const RETRY_STATUSES = new Set([502, 503, 504]);

const STATUS_CODES: Record<number, string> = {
  400: 'validation_error',
  401: 'authentication_failed',
  403: 'permission_denied',
  404: 'not_found',
  429: 'throttled',
  501: 'not_implemented',
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function toResult<T>(res: Response): Promise<T> {
  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
  }
  const envelope = (body ?? {}) as { success?: boolean; data?: unknown; error?: { code?: string; message?: string } };

  if (!res.ok) {
    const code = envelope.error?.code || STATUS_CODES[res.status] || (res.status >= 500 ? 'server_error' : 'error');
    const message =
      envelope.error?.message ||
      (res.status >= 500 ? 'The server had a problem. Please try again.' : res.statusText || 'Request failed.');
    throw new ApiError(res.status, code, message);
  }
  if (envelope.success === true && 'data' in envelope) return envelope.data as T;
  return body as T;
}

export function createApiClient(options: ApiClientOptions) {
  const {
    baseUrl,
    getToken,
    fetchImpl = (...args: Parameters<typeof fetch>) => fetch(...args),
    timeoutMs = 60_000,
    slowAfterMs = 4_000,
    retryDelayMs = 1_000,
  } = options;

  let slowCount = 0;
  const listeners = new Set<() => void>();
  const changeSlow = (delta: number) => {
    slowCount += delta;
    listeners.forEach((listener) => listener());
  };

  async function attempt(url: string, init: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetchImpl(url, { ...init, signal: controller.signal });
    } catch (err) {
      if (controller.signal.aborted) {
        throw new ApiError(0, 'timeout', 'The server took too long to respond. Please try again.');
      }
      throw new ApiError(0, 'network_error', 'Could not reach the server. Check your connection and try again.');
    } finally {
      clearTimeout(timer);
    }
  }

  async function request<T>(path: string, { method = 'GET', body, headers = {} }: RequestOptions = {}): Promise<T> {
    const token = await getToken();
    const init: RequestInit = {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    };
    const url = `${baseUrl}${path}`;

    let markedSlow = false;
    const slowTimer = setTimeout(() => {
      markedSlow = true;
      changeSlow(1);
    }, slowAfterMs);

    try {
      let res: Response;
      try {
        res = await attempt(url, init);
      } catch (err) {
        if (method !== 'GET' || (err instanceof ApiError && err.code === 'timeout')) throw err;
        await sleep(retryDelayMs);
        res = await attempt(url, init);
      }
      if (method === 'GET' && RETRY_STATUSES.has(res.status)) {
        await sleep(retryDelayMs);
        res = await attempt(url, init);
      }
      return await toResult<T>(res);
    } finally {
      clearTimeout(slowTimer);
      if (markedSlow) changeSlow(-1);
    }
  }

  return {
    request,
    get: <T>(path: string) => request<T>(path),
    post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
    /** True while at least one request has been running longer than `slowAfterMs`. */
    isSlow: () => slowCount > 0,
    subscribeSlow: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
