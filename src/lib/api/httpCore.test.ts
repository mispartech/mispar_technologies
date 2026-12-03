import { describe, expect, test } from 'bun:test';
import { ApiError, createApiClient } from './httpCore';

type Reply = Response | Error | (() => Promise<Response>);

function mockFetch(replies: Reply[]) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetchImpl = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const reply = replies.shift();
    if (!reply) throw new Error('no more replies');
    if (reply instanceof Error) throw reply;
    if (typeof reply === 'function') return reply();
    return reply;
  }) as unknown as typeof fetch;
  return { fetchImpl, calls };
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function client(replies: Reply[], extra: Partial<Parameters<typeof createApiClient>[0]> = {}) {
  const mock = mockFetch(replies);
  const api = createApiClient({
    baseUrl: 'https://api.test',
    getToken: async () => 'jwt-123',
    fetchImpl: mock.fetchImpl,
    retryDelayMs: 0,
    ...extra,
  });
  return { api, calls: mock.calls };
}

describe('api client', () => {
  test('unwraps the success envelope and sends the bearer token, no org header', async () => {
    const { api, calls } = client([json(200, { success: true, data: { ok: 1 } })]);
    expect(await api.get('/api/v1/admin/me/')).toEqual({ ok: 1 });
    const headers = calls[0].init.headers as Record<string, string>;
    expect(calls[0].url).toBe('https://api.test/api/v1/admin/me/');
    expect(headers.Authorization).toBe('Bearer jwt-123');
    expect(headers['X-Organization-ID']).toBeUndefined();
  });

  test('retries a GET once on 503', async () => {
    const { api, calls } = client([json(503, {}), json(200, { success: true, data: 'ok' })]);
    expect(await api.get('/x/')).toBe('ok');
    expect(calls.length).toBe(2);
  });

  test('retries a GET once on a network error', async () => {
    const { api, calls } = client([new TypeError('Failed to fetch'), json(200, { success: true, data: 'ok' })]);
    expect(await api.get('/x/')).toBe('ok');
    expect(calls.length).toBe(2);
  });

  test('does not retry a 4xx and normalises the error envelope', async () => {
    const { api, calls } = client([
      json(403, { success: false, error: { code: 'admin_scope_forbidden', message: 'Out of scope.' } }),
    ]);
    const err = (await api.get('/x/').catch((e) => e)) as ApiError;
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(403);
    expect(err.code).toBe('admin_scope_forbidden');
    expect(err.message).toBe('Out of scope.');
    expect(calls.length).toBe(1);
  });

  test('does not retry a POST on 503', async () => {
    const { api, calls } = client([json(503, {})]);
    const err = (await api.post('/x/', { a: 1 }).catch((e) => e)) as ApiError;
    expect(err.status).toBe(503);
    expect(err.code).toBe('server_error');
    expect(calls.length).toBe(1);
  });

  test('flags slow requests and clears the flag when they finish', async () => {
    let release: (r: Response) => void = () => {};
    const pending = () => new Promise<Response>((resolve) => (release = resolve));
    const { api } = client([pending], { slowAfterMs: 10 });
    let notified = 0;
    api.subscribeSlow(() => notified++);

    const result = api.get('/slow/');
    expect(api.isSlow()).toBe(false);
    await new Promise((r) => setTimeout(r, 30));
    expect(api.isSlow()).toBe(true);
    release(json(200, { success: true, data: 'done' }));
    expect(await result).toBe('done');
    expect(api.isSlow()).toBe(false);
    expect(notified).toBe(2);
  });

  test('a fast request never sets the slow flag', async () => {
    const { api } = client([json(200, { success: true, data: 1 })], { slowAfterMs: 50 });
    await api.get('/fast/');
    expect(api.isSlow()).toBe(false);
  });
});
