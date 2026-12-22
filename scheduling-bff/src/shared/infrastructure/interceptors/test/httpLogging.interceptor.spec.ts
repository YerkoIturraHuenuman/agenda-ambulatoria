import { CallHandler, ExecutionContext, Logger } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { HttpLoggingInterceptor } from '../httpLogging.interceptor';

function contextFor(url: string, body?: unknown, type = 'http'): ExecutionContext {
  const request = { method: 'POST', originalUrl: url, url, headers: { 'x-request-id': 'req-1' }, query: { page: '1' }, body };
  const response = { statusCode: 201 };
  return { getType: () => type, switchToHttp: () => ({ getRequest: () => request, getResponse: () => response }) } as unknown as ExecutionContext;
}

describe('HttpLoggingInterceptor', () => {
  const interceptor = new HttpLoggingInterceptor();
  let log: jest.SpyInstance;

  beforeEach(() => {
    log = jest.spyOn(Logger.prototype, 'log').mockImplementation();
  });

  afterEach(() => jest.restoreAllMocks());

  it('logs request and response with redacted bodies', async () => {
    const handler: CallHandler = { handle: () => of({ token: 'abc', id: 1 }) };
    await lastValueFrom(interceptor.intercept(contextFor('/api/v1/auth/session', { code: '123456' }), handler));

    expect(log).toHaveBeenNthCalledWith(1, expect.objectContaining({ msg: 'request', requestId: 'req-1', body: { code: '[REDACTED]' } }));
    expect(log).toHaveBeenNthCalledWith(2, expect.objectContaining({ msg: 'response', status: 201, body: { token: '[REDACTED]', id: 1 } }));
  });

  it('skips health checks', async () => {
    const handler: CallHandler = { handle: () => of({ ok: true }) };
    await lastValueFrom(interceptor.intercept(contextFor('/health/live'), handler));
    expect(log).not.toHaveBeenCalled();
  });

  it('logs only the request on event streams', async () => {
    const handler: CallHandler = { handle: () => of({ data: 'x' }) };
    await lastValueFrom(interceptor.intercept(contextFor('/api/v1/events'), handler));
    expect(log).toHaveBeenCalledTimes(1);
  });

  it('ignores non http contexts', async () => {
    const handler: CallHandler = { handle: () => of(1) };
    await lastValueFrom(interceptor.intercept(contextFor('/x', undefined, 'rpc'), handler));
    expect(log).not.toHaveBeenCalled();
  });
});
