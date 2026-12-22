import { ArgumentsHost, BadRequestException, ForbiddenException } from '@nestjs/common';
import { DomainExceptionFilter } from '../domainException.filter';

const run = (exception: unknown) => {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const host = { switchToHttp: () => ({ getResponse: () => ({ status }) }) } as unknown as ArgumentsHost;
  jest.spyOn((DomainExceptionFilter.prototype as any).logger ?? console, 'error').mockImplementation(() => undefined);
  new DomainExceptionFilter().catch(exception, host);
  return { status: status.mock.calls[0][0], body: json.mock.calls[0][0] };
};

describe('DomainExceptionFilter', () => {
  it('maps domain errors by kind', () => {
    const { status, body } = run({ kind: 'conflict', code: 'NO_CANDIDATES', message: 'sin candidatos', details: { a: 1 } });
    expect(status).toBe(409);
    expect(body).toEqual({ statusCode: 409, code: 'NO_CANDIDATES', message: 'sin candidatos', details: { a: 1 } });
    expect(run({ kind: 'not_found', message: 'x' }).body.code).toBe('ERROR_DOMAIN');
    expect(run({ kind: 'unauthorized', code: 'INVALID_TOKEN', message: 'x' }).status).toBe(401);
  });

  it('keeps the status of HTTP exceptions', () => {
    expect(run(new BadRequestException('mal')).body).toMatchObject({ statusCode: 400, code: 'INVALID_REQUEST', message: 'mal' });
    expect(run(new ForbiddenException({ message: 'no', code: 'X' })).body).toMatchObject({ statusCode: 403, code: 'X' });
    expect(run(new ForbiddenException('no')).body.code).toBe('ERROR_HTTP');
  });

  it('translates database errors', () => {
    expect(run({ code: '23P01' }).body.code).toBe('DATA_CONFLICT');
    expect(run({ code: '23505' }).status).toBe(409);
    expect(run({ code: '40001' }).body.code).toBe('CONCURRENCY_CONFLICT');
    expect(run({ code: '23000' }).body.code).toBe('IMMUTABLE_RECORD');
    expect(run({ code: '23503' })).toMatchObject({ status: 422, body: { code: 'INVALID_REFERENCE' } });
  });

  it('hides the detail of unknown errors', () => {
    expect(run(new Error('secreto'))).toMatchObject({ status: 500, body: { code: 'ERROR_INTERNAL', message: 'Error interno del servidor' } });
    expect(run('texto').status).toBe(500);
  });
});
