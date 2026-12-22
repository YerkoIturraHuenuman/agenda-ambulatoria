import { Appointment, AppointmentStatus } from '../entities/appointment.entity';
import { InvalidTransitionError } from '../errors/invalidTransition.error';
import { AppointmentStatusRules } from './appointmentStatus.rules';
import { SlotRules } from './slot.rules';

export abstract class AppointmentRules {
  static transition(
    current: Appointment,
    to: AppointmentStatus,
    now: Date,
  ): { appointment: Appointment; releasesSlot: boolean } {
    if (!AppointmentStatusRules.canTransition(current.status, to)) {
      throw new InvalidTransitionError(current.id, current.status, to, [...AppointmentStatusRules.allowedTransitions(current.status)]);
    }
    const appointment = new Appointment(
      current.id, current.centerId, current.professionalId, current.room, current.specialtyCode,
      current.patientId, current.startsAt, current.durationMin, to,
    );
    return { appointment, releasesSlot: to === 'cancelled' && SlotRules.cancellationReleasesSlot(current.startsAt, now) };
  }
}
