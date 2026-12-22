import { HttpStatus } from '@nestjs/common';

export const UPSTREAM_FAILURES = {
  timeout: { status: HttpStatus.GATEWAY_TIMEOUT, code: 'SLOW_SERVICE', message: 'El sistema está tardando más de lo normal. Intenta de nuevo en unos segundos.' },
  red: { status: HttpStatus.SERVICE_UNAVAILABLE, code: 'SERVICE_NOT_AVAILABLE', message: 'El sistema no está disponible por un momento. Intenta de nuevo en unos minutos.' },
  response: { status: HttpStatus.BAD_GATEWAY, code: 'SERVICE_WITH_ERROR', message: 'Tuvimos un problema de nuestro lado. Intenta de nuevo en unos segundos.' },
};

export const STATUS_BY_KIND: Record<string, number> = {
  unauthorized: HttpStatus.UNAUTHORIZED,
  forbidden: HttpStatus.FORBIDDEN,
};

export const INVALID_JSON_MESSAGE = 'El contenido enviado no es un JSON válido.';

export const UNEXPECTED_ERROR_MESSAGE = 'Tuvimos un problema de nuestro lado. Intenta de nuevo en unos segundos.';
