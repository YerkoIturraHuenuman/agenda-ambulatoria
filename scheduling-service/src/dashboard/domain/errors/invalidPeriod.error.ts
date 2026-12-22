export class InvalidPeriodError extends Error {
  readonly kind = 'invalid' as const;
  readonly code = 'INVALID_PERIOD';

  constructor() {
    super('La fecha "desde" no puede ser posterior a la fecha "hasta".');
  }
}
