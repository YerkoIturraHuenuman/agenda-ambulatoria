import { AppointmentStatus } from './appointment.entity';

export interface StatusChange {
  to: AppointmentStatus;
}
