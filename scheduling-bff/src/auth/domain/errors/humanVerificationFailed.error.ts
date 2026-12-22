export class HumanVerificationFailedError extends Error {
  readonly kind = 'forbidden' as const;
  readonly code = 'HUMAN_VERIFICATION_FAILED';
  constructor() {
    super('No pudimos comprobar que no eres un robot. Intenta de nuevo.');
  }
}
