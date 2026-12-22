export class AttendanceBeforeDayError extends Error {
  readonly kind = 'unprocessable' as const;
  readonly code = 'ATTENDANCE_BEFORE_DAY';

  constructor(appointmentId: string, date: string) {
    super(`No se puede registrar la llegada ni la atención antes del día de la cita (${appointmentId}, ${date}).`);
  }
}
