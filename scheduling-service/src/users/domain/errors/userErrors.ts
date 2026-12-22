export class InvalidAccessCodeError extends Error {
  readonly kind = 'unauthorized' as const;
  readonly code = 'INVALID_ACCESS_CODE';
  constructor() {
    super('Código de personal incorrecto.');
  }
}
