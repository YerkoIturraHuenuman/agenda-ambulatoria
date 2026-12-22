export class AppointmentNotFoundError extends Error {
  readonly kind = 'not_found' as const;
  readonly code = 'APPOINTMENT_NOT_FOUND';
  constructor(appointmentId: string) {
    super(`No existe la cita ${appointmentId}.`);
  }
}
