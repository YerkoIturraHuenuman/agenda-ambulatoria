export class ManagerOnlyAccessError extends Error {
  readonly kind = 'forbidden' as const;
  readonly code = 'MANAGER_ONLY_ACCESS';
  constructor() {
    super('El panel de recuperación es solo para la jefatura del centro.');
  }
}
