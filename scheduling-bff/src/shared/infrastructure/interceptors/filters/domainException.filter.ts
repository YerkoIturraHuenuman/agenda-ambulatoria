import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';
import { UpstreamError } from '../../http/upstreamClient';

import { INVALID_JSON_MESSAGE, STATUS_BY_KIND, UNEXPECTED_ERROR_MESSAGE, UPSTREAM_FAILURES } from '../../constants/domainException.filter.constants';

interface DomainError {
  kind?: string;
  code?: string;
  message?: string;
}

@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    if (exception instanceof UpstreamError) return this.sendUpstreamError(response, exception);

    const error = exception as DomainError;
    if (error?.kind && STATUS_BY_KIND[error.kind]) return this.sendDomainError(response, STATUS_BY_KIND[error.kind], error);
    if (exception instanceof HttpException) return this.sendHttpError(response, exception);

    this.sendUnexpectedError(response, exception);
  }

  private sendUpstreamError(response: Response, error: UpstreamError): void {
    if (error.cause === 'response' && error.status !== null && error.status < 500) {
      response.status(error.status).json(error.body ?? { statusCode: error.status });
      return;
    }
    this.logger.error({ msg: 'upstream failure', service: error.service, cause: error.cause, status: error.status });
    const { status, code, message } = UPSTREAM_FAILURES[error.cause];
    response.status(status).json({ statusCode: status, code, message, service: error.service });
  }

  private sendDomainError(response: Response, status: number, error: DomainError): void {
    response.status(status).json({ statusCode: status, code: error.code, message: error.message });
  }

  private sendHttpError(response: Response, exception: HttpException): void {
    const status = exception.getStatus();
    const body = exception.getResponse() as string | { message?: unknown; details?: unknown };
    const rawMessage = typeof body === 'string' ? body : body.message;
    const isInvalidJson = status === 400 && /JSON/.test(String(rawMessage));
    response.status(status).json({
      statusCode: status,
      code: status === 400 ? 'INVALID_REQUEST' : 'ERROR_HTTP',
      message: isInvalidJson ? INVALID_JSON_MESSAGE : rawMessage,
      ...(typeof body === 'object' && body.details ? { details: body.details } : {}),
    });
  }

  private sendUnexpectedError(response: Response, exception: unknown): void {
    this.logger.error({
      msg: 'unhandled exception',
      errorName: exception instanceof Error ? exception.name : undefined,
      message: exception instanceof Error ? exception.message : String(exception),
      stack: exception instanceof Error ? exception.stack : undefined,
    });
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ statusCode: 500, code: 'ERROR_INTERNAL', message: UNEXPECTED_ERROR_MESSAGE });
  }
}
