import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';
import { LOG_CONTEXT, REQUEST_SENSITIVE_KEYS, SKIPPED_PATHS, STREAM_PATHS } from '../constants/httpLogging.constants';
import { loggableBody, redact } from '../services/logSanitizer';

@Injectable()
export class HttpLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LOG_CONTEXT);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();

    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const path = request.originalUrl ?? request.url;
    if (SKIPPED_PATHS.some((skipped) => path.startsWith(skipped))) return next.handle();

    const startedAt = Date.now();
    const requestId = (request.headers['x-request-id'] as string | undefined) ?? (request as Request & { id?: string }).id;
    const isStream = STREAM_PATHS.some((stream) => path.includes(stream));

    this.logger.log({
      msg: 'request',
      requestId,
      method: request.method,
      url: path,
      query: redact(request.query, REQUEST_SENSITIVE_KEYS),
      body: loggableBody(request.body, REQUEST_SENSITIVE_KEYS),
    });

    if (isStream) return next.handle();

    return next.handle().pipe(
      tap((data) =>
        this.logger.log({
          msg: 'response',
          requestId,
          method: request.method,
          url: path,
          status: response.statusCode,
          durationMs: Date.now() - startedAt,
          body: loggableBody(data),
        }),
      ),
    );
  }
}
