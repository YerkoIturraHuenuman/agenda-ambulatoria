import { CallHandler, ExecutionContext, HttpException, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Request } from 'express';
import { catchError, Observable, throwError } from 'rxjs';
import { LOG_CONTEXT, SKIPPED_PATHS } from '../constants/httpLogging.constants';
import { loggableBody } from '../services/logSanitizer';

@Injectable()
export class ErrorLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LOG_CONTEXT);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();

    const request = context.switchToHttp().getRequest<Request>();
    const path = request.originalUrl ?? request.url;
    if (SKIPPED_PATHS.some((skipped) => path.startsWith(skipped))) return next.handle();

    const requestId = (request.headers['x-request-id'] as string | undefined) ?? (request as Request & { id?: string }).id;

    return next.handle().pipe(
      catchError((exception: unknown) => {
        const error = exception as { kind?: string; code?: string; message?: string; stack?: string; name?: string };
        const expected = exception instanceof HttpException ? exception.getStatus() < 500 : Boolean(error?.kind);
        const entry = {
          msg: 'error',
          requestId,
          method: request.method,
          url: path,
          errorName: error?.name,
          kind: error?.kind,
          code: error?.code,
          message: error?.message,
          response: exception instanceof HttpException ? loggableBody(exception.getResponse()) : undefined,
        };
        if (expected) this.logger.warn(entry);
        else this.logger.error({ ...entry, stack: error?.stack });
        return throwError(() => exception);
      }),
    );
  }
}
