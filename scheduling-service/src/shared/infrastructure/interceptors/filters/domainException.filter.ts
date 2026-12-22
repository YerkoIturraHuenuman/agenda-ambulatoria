import { postgresError } from '@/shared/infrastructure/database/prisma/dbErrors';
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';
import { DATABASE_ERRORS, STATUS_BY_KIND } from '../../constants/domainException.filter.constants';

interface DomainError {
  kind?: string;
  code?: string;
  message?: string;
  details?: unknown;
}

@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const error = exception as DomainError;

    if (error?.kind && STATUS_BY_KIND[error.kind]) return this.sendDomainError(response, error);
    if (exception instanceof HttpException) return this.sendHttpError(response, exception);

    const databaseError = postgresError(exception);
    const known = databaseError?.code ? DATABASE_ERRORS[databaseError.code] : undefined;
    if (known) return this.sendDatabaseError(response, known, databaseError?.constraint);

    this.sendUnexpectedError(response, exception);
  }

  private sendDomainError(response: Response, error: DomainError): void {
    response.status(STATUS_BY_KIND[error.kind!]).json({
      statusCode: STATUS_BY_KIND[error.kind!],
      code: error.code ?? 'ERROR_DOMAIN',
      message: error.message,
      details: error.details,
    });
  }

  private sendHttpError(response: Response, exception: HttpException): void {
    const status = exception.getStatus();
    const body = exception.getResponse();
    const message = typeof body === 'string' ? body : (body as any).message;
    response.status(status).json({
      statusCode: status,
      code: (typeof body === 'object' && (body as { code?: string }).code) || (status === 400 ? 'INVALID_REQUEST' : 'ERROR_HTTP'),
      message,
    });
  }

  private sendDatabaseError(response: Response, { withConstraint, ...body }: (typeof DATABASE_ERRORS)[string], constraint?: string): void {
    response.status(body.statusCode).json({ ...body, ...(withConstraint && { details: { constraint } }) });
  }

  private sendUnexpectedError(response: Response, exception: unknown): void {
    this.logger.error({
      msg: 'unhandled exception',
      errorName: exception instanceof Error ? exception.name : undefined,
      message: exception instanceof Error ? exception.message : String(exception),
      stack: exception instanceof Error ? exception.stack : undefined,
    });
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: 500,
      code: 'ERROR_INTERNAL',
      message: 'Error interno del servidor',
    });
  }
}
