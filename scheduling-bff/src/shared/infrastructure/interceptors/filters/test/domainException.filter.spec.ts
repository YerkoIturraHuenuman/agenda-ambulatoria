import { ArgumentsHost, BadRequestException, ForbiddenException, HttpException } from '@nestjs/common';
import { UpstreamError } from '../../../http/upstreamClient';
import { DomainExceptionFilter } from '../domainException.filter';

const run = (exception: unknown) => {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const host = { switchToHttp: () => ({ getResponse: () => ({ status }) }) } as unknown as ArgumentsHost;
  const filter = new DomainExceptionFilter();
  jest.spyOn((filter as any).logger, 'error').mockImplementation(() => undefined);
  filter.catch(exception, host);
  return { status: status.mock.calls[0][0], body: json.mock.calls[0][0] };
};

describe('DomainExceptionFilter', () => {
  it('passes through the 4xx body of the services', () => {
    expect(run(new UpstreamError('scheduling-service', 'response', 409, { code: 'NO_CANDIDATES' }))).toEqual({ status: 409, body: { code: 'NO_CANDIDATES' } });
    expect(run(new UpstreamError('scheduling-service', 'response', 404, null)).body).toEqual({ statusCode: 404 });
  });

  it('turns service failures into plain messages', () => {
    expect(run(new UpstreamError('scheduling-service', 'timeout', null, null))).toMatchObject({ status: 504, body: { code: 'SLOW_SERVICE', service: 'scheduling-service' } });
    expect(run(new UpstreamError('scheduling-service', 'red', null, null))).toMatchObject({ status: 503, body: { code: 'SERVICE_NOT_AVAILABLE' } });
    expect(run(new UpstreamError('scheduling-service', 'response', 500, null))).toMatchObject({ status: 502, body: { code: 'SERVICE_WITH_ERROR' } });
  });

  it('maps unauthorized and forbidden domain errors', () => {
    expect(run({ kind: 'unauthorized', code: 'INVALID_TOKEN', message: 'x' })).toMatchObject({ status: 401, body: { code: 'INVALID_TOKEN' } });
    expect(run({ kind: 'forbidden', code: 'MANAGER_ONLY_ACCESS', message: 'x' })).toMatchObject({ status: 403, body: { code: 'MANAGER_ONLY_ACCESS' } });
  });

  it('keeps the status of HTTP exceptions', () => {
    expect(run(new BadRequestException('mal')).body).toMatchObject({ statusCode: 400, code: 'INVALID_REQUEST', message: 'mal' });
    expect(run(new ForbiddenException('no')).body.code).toBe('ERROR_HTTP');
    expect(run(new HttpException({ message: 'm', details: { a: 1 } }, 422)).body).toMatchObject({ details: { a: 1 } });
  });

  it('hides the detail of unknown errors', () => {
    expect(run(new Error('secreto'))).toMatchObject({ status: 500, body: { code: 'ERROR_INTERNAL' } });
    expect(run('texto').status).toBe(500);
  });
});
