import { APPOINTMENT_STATUSES } from '../constants/appointment.entity.constants';

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export class Appointment {
  constructor(
    readonly id: string,
    readonly centerId: string,
    readonly professionalId: string,
    readonly room: string,
    readonly specialtyCode: number,
    readonly patientId: string,
    readonly startsAt: Date,
    readonly durationMin: number,
    readonly status: AppointmentStatus,
  ) {}

  get endsAt(): Date {
    return new Date(this.startsAt.getTime() + this.durationMin * 60_000);
  }
}
