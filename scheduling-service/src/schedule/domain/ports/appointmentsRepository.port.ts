import { Appointment, AppointmentStatus } from '../entities/appointment.entity';

export abstract class AppointmentsRepositoryPort {
  abstract getForUpdate(appointmentId: string): Promise<Appointment | null>;

  abstract saveTransition(
    appointment: Appointment,
    from: AppointmentStatus,
    userId: string,
    at: Date,
  ): Promise<void>;

  abstract findAppointmentOverlaps(patientId: string, startsAt: Date, endsAt: Date): Promise<string | null>;

  abstract createFromSlot(data: {
    centerId: string;
    professionalId: string;
    room: string;
    specialtyCode: number;
    consultationTypeCode: number;
    patientId: string;
    identifierType: number;
    startsAt: Date;
    durationMin: number;
  }): Promise<string>;
}
