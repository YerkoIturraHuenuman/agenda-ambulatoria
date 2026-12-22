export class InvalidTokenError extends Error {
  readonly kind = 'unauthorized' as const;
  readonly code = 'INVALID_TOKEN';
  constructor() {
    super('Falta la sesión o no es válida. Ingresa de nuevo.');
  }
}

export class ExpiredTokenError extends Error {
  readonly kind = 'unauthorized' as const;
  readonly code = 'TOKEN_EXPIRED';
  constructor() {
    super('La sesión expiró. Ingresa de nuevo.');
  }
}

export class ForeignCenterError extends Error {
  readonly kind = 'forbidden' as const;
  readonly code = 'FOREIGN_CENTER';
  constructor() {
    super('No tienes acceso a la información de otro centro.');
  }
}
