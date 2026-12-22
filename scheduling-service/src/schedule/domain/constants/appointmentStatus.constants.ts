import { AppointmentStatus } from '../entities/appointment.entity';

export const TRANSITIONS: Record<AppointmentStatus, readonly AppointmentStatus[]> = {
  scheduled: ['confirmed', 'cancelled', 'no_show'],
  confirmed: ['arrived', 'cancelled', 'no_show'],
  arrived: ['attended'],
  attended: [],
  cancelled: [],
  no_show: [],
};
