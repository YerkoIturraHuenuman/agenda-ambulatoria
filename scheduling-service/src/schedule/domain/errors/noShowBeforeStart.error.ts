export class NoShowBeforeStartError extends Error {
  readonly kind = 'unprocessable' as const;
  readonly code = 'NO_SHOW_BEFORE_START';

  constructor(appointmentId: string, startsAt: string) {
    super(
      `No se puede registrar que no asistió antes de la hora de la cita (${appointmentId}, ${startsAt}). Si la persona avisa antes, cancela la cita: si faltan 60 minutos o más, el cupo se libera para la lista de espera.`,
    );
  }
}
