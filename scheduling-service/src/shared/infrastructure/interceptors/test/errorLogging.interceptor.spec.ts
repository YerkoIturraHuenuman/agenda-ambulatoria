import { BadRequestException, CallHandler, ExecutionContext, Logger } from '@nestjs/common';
import { lastValueFrom, of, throwError } from 'rxjs';
import { ErrorLoggingInterceptor } from '../errorLogging.interceptor';

function contextFor(url: string, type = 'http'): ExecutionContext {
  const request = { method: 'GET', originalUrl: url, url, headers: { 'x-request-id': 'req-1' } };
  return { getType: () => type, switchToHttp: () => ({ getRequest: () => request }) } as unknown as ExecutionContext;
}

describe('ErrorLoggingInterceptor', () => {
  const interceptor = new ErrorLoggingInterceptor();
  let warn: jest.SpyInstance;
  let error: jest.SpyInstance;

  beforeEach(() => {
    warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    error = jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => jest.restoreAllMocks());

  it('warns on expected http errors and rethrows them', async () => {
    const failure = new BadRequestException({ code: 'INVALID', message: 'mal' });
    const handler: CallHandler = { handle: () => throwError(() => failure) };
    await expect(lastValueFrom(interceptor.intercept(contextFor('/api/v1/x'), handler))).rejects.toBe(failure);
    expect(warn).toHaveBeenCalledWith(expect.objectContaining({ msg: 'error', requestId: 'req-1', response: expect.objectContaining({ code: 'INVALID' }) }));
    expect(error).not.toHaveBeenCalled();
  });

  it('warns on domain errors with a kind', async () => {
    const failure = Object.assign(new Error('regla'), { kind: 'conflict', code: 'RULE' });
    const handler: CallHandler = { handle: () => throwError(() => failure) };
    await expect(lastValueFrom(interceptor.intercept(contextFor('/api/v1/x'), handler))).rejects.toBe(failure);
    expect(warn).toHaveBeenCalledWith(expect.objectContaining({ kind: 'conflict', code: 'RULE', message: 'regla' }));
  });

  it('logs unexpected errors with the stack', async () => {
    const failure = new Error('boom');
    const handler: CallHandler = { handle: () => throwError(() => failure) };
    await expect(lastValueFrom(interceptor.intercept(contextFor('/api/v1/x'), handler))).rejects.toBe(failure);
    expect(error).toHaveBeenCalledWith(expect.objectContaining({ message: 'boom', stack: expect.any(String) }));
  });

  it('skips health checks and non http contexts', async () => {
    const handler: CallHandler = { handle: () => of(1) };
    await lastValueFrom(interceptor.intercept(contextFor('/health/live'), handler));
    await lastValueFrom(interceptor.intercept(contextFor('/x', 'rpc'), handler));
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });
});
