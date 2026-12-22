export class PatientWithAppointmentError extends Error {
  readonly kind = 'conflict' as const;
  readonly code = 'PATIENT_WITH_APPOINTMENT_IN_HOURS';
  constructor(patientId: string, appointmentId: string) {
    super(`${patientId} ya tiene la cita ${appointmentId} a esa hora (R4).`);
  }
}
