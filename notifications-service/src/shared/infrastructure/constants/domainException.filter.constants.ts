import { HttpStatus } from '@nestjs/common';

export const STATUS_BY_KIND: Record<string, number> = {
  forbidden: HttpStatus.FORBIDDEN,
  unauthorized: HttpStatus.UNAUTHORIZED,
  not_found: HttpStatus.NOT_FOUND,
  conflict: HttpStatus.CONFLICT,
  unprocessable: HttpStatus.UNPROCESSABLE_ENTITY,
  invalid: HttpStatus.BAD_REQUEST,
};

export const DATABASE_ERRORS: Record<string, { statusCode: number; code: string; message: string; withConstraint: boolean }> = {
  '23P01': { statusCode: 409, code: 'DATA_CONFLICT', message: 'La operación choca con datos existentes (box ocupado u oferta duplicada).', withConstraint: true },
  '23505': { statusCode: 409, code: 'DATA_CONFLICT', message: 'La operación choca con datos existentes (box ocupado u oferta duplicada).', withConstraint: true },
  '23000': { statusCode: 409, code: 'IMMUTABLE_RECORD', message: 'Ese registro es parte del historial y no se puede borrar ni modificar.', withConstraint: false },
  '23503': { statusCode: 422, code: 'INVALID_REFERENCE', message: 'Una referencia no existe (usuario, centro, profesional u otro).', withConstraint: true },
};
