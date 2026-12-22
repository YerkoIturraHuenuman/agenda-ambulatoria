export class InvalidTokenError extends Error {
  readonly kind = 'unauthorized' as const;
  readonly code = 'INVALID_TOKEN';
  constructor() {
    super('Falta la sesión o no es válida.');
  }
}

export class ExpiredTokenError extends Error {
  readonly kind = 'unauthorized' as const;
  readonly code = 'EXPIRED_TOKEN';
  constructor() {
    super('La sesión expiró.');
  }
}

export class ForbiddenRoleError extends Error {
  readonly kind = 'forbidden' as const;
  readonly code = 'FORBIDDEN_ROLE';
  constructor() {
    super('Tu rol no tiene acceso a esta acción.');
  }
}
