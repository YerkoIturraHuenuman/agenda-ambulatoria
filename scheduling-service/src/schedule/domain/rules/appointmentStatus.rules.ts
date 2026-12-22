import { AppointmentStatus } from '../entities/appointment.entity';
import { TRANSITIONS } from '../constants/appointmentStatus.constants';

export abstract class AppointmentStatusRules {
  static allowedTransitions(from: AppointmentStatus): readonly AppointmentStatus[] {
    return TRANSITIONS[from];
  }

  static canTransition(from: AppointmentStatus, to: AppointmentStatus): boolean {
    return TRANSITIONS[from].includes(to);
  }
}
