import { RELEASE_MINIMUM_MINUTES } from '../constants/slot.entity.constants';
import { Appointment } from '../entities/appointment.entity';
import { NewSlot } from '../entities/slot.entity';

export abstract class SlotRules {
  static cancellationReleasesSlot(startsAt: Date, cancellationMoment: Date): boolean {
    const remainingMinutes = (startsAt.getTime() - cancellationMoment.getTime()) / 60_000;
    return remainingMinutes >= RELEASE_MINIMUM_MINUTES;
  }

  static fromAppointment(appointment: Appointment): NewSlot {
    return {
      appointmentId: appointment.id,
      centerId: appointment.centerId,
      professionalId: appointment.professionalId,
      room: appointment.room,
      specialtyCode: appointment.specialtyCode,
      startsAt: appointment.startsAt,
      endsAt: appointment.endsAt,
    };
  }
}
