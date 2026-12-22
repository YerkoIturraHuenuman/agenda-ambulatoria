export class SessionNoLongerValidError extends Error {
  readonly kind = 'unauthorized' as const;
  readonly code = 'SESSION_NOT_VALID';
  constructor() {
    super('Tu usuario ya no tiene acceso. Ingresa de nuevo.');
  }
}
