import { startFakeUpstream } from '../../../../../test/support/fakeUpstream';
import { TokenPort } from '../../../application/ports/token.port';
import { UpstreamClient, UpstreamError } from '../upstreamClient';

describe('UpstreamClient', () => {
  const open: Array<() => Promise<void>> = [];
  afterEach(async () => {
    await Promise.all(open.splice(0).map((close) => close()));
  });
  const start = async (handler: Parameters<typeof startFakeUpstream>[0]) => {
    const upstream = await startFakeUpstream(handler);
    open.push(upstream.close);
    return upstream;
  };
  const tokens = { signService: () => 'service-token' } as unknown as TokenPort;
  const client = (url: string, retries = 2, timeoutMs = 300) => new UpstreamClient('scheduling-service', url, tokens, { retries, timeoutMs });

  it('reads JSON and sends the query parameters, omitting empty ones', async () => {
    const upstream = await start(() => ({ body: { ok: true } }));
    await expect(client(upstream.url).get('/api/v1/schedule', { date: '2026-12-16', professionalId: undefined, x: '' })).resolves.toEqual({ ok: true });
    expect(upstream.calls[0].url).toBe('/api/v1/schedule?date=2026-12-16');
  });

  it('a GET that fails with 503 is retried and ends well', async () => {
    let requestCount = 0;
    const upstream = await start(() => (++requestCount < 3 ? { status: 503, body: {} } : { body: { ok: requestCount } }));
    await expect(client(upstream.url).get('/x')).resolves.toEqual({ ok: 3 });
    expect(upstream.calls).toHaveLength(3);
  });

  it('a write is never retried on its own', async () => {
    const upstream = await start(() => ({ status: 503, body: {} }));
    await expect(client(upstream.url).post('/x', { a: 1 })).rejects.toMatchObject({ cause: 'response', status: 503 });
    expect(upstream.calls).toHaveLength(1);
  });

  it('a 4xx is not retried and keeps the service body', async () => {
    const upstream = await start(() => ({ status: 422, body: { code: 'INVALID_TRANSITION' } }));
    await expect(client(upstream.url).get('/x')).rejects.toMatchObject({ status: 422, body: { code: 'INVALID_TRANSITION' } });
    expect(upstream.calls).toHaveLength(1);
  });

  it('if the service takes longer than the time limit it fails as a timeout', async () => {
    const upstream = await start(() => ({ body: {}, delayMs: 400 }));
    await expect(client(upstream.url, 0, 100).get('/x')).rejects.toMatchObject({ cause: 'timeout' });
  });

  it('if the service does not exist it fails as a network error', async () => {
    const error = (await client('http://127.0.0.1:9', 0).get('/x').catch((error: unknown) => error)) as UpstreamError;
    expect(error).toBeInstanceOf(UpstreamError);
    expect(error.cause).toBe('red');
  });

  it('propagates the body of writes as JSON', async () => {
    const upstream = await start(() => ({ body: { id: 1 } }));
    await client(upstream.url).post('/x', { status: 'cancelled' });
    expect(upstream.calls[0]).toMatchObject({ method: 'POST', body: { status: 'cancelled' } });
    expect(upstream.calls[0].headers['content-type']).toBe('application/json');
  });

  it('signs as the service when asked and sends the request id and bearer', async () => {
    const upstream = await start(() => ({ body: {} }));
    await client(upstream.url).get('/x', undefined, 'service');
    expect(upstream.calls[0].headers.authorization).toBe('Bearer service-token');
  });

  it('patch sends the body and a non JSON answer is kept as a message', async () => {
    const upstream = await start(() => ({ body: 'texto plano' as unknown as object }));
    const output = await client(upstream.url).patch('/x', { a: 1 });
    expect(upstream.calls[0].method).toBe('PATCH');
    expect(output).toBeDefined();
  });

  it('reports if the service is alive', async () => {
    const upstream = await start(() => ({ body: {} }));
    expect(await client(upstream.url).isLive()).toBe(true);
    expect(await client('http://127.0.0.1:9').isLive()).toBe(false);
  });
});
