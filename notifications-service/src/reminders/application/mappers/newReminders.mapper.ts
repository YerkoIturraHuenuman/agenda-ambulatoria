import { parseLocalDateTime, toLocalDate } from '@/shared/application/dto/localTime';
import { NewReminder } from '../../domain/entities/reminder.entity';
import { GenerateRemindersBody } from '../dto/reminders.dto';

export abstract class NewRemindersMapper {
  static toModels(body: GenerateRemindersBody): NewReminder[] {
    return body.appointments.map((appointment) => {
      const appointmentStartsAt = parseLocalDateTime(appointment.startsAt);
      return {
        appointmentId: appointment.appointmentId,
        patientId: appointment.patientId,
        identifierType: appointment.identifierType,
        centerId: body.centerId,
        appointmentDate: toLocalDate(appointmentStartsAt),
        appointmentStartsAt,
        professional: appointment.professional,
        specialty: appointment.specialty,
        room: appointment.room,
        noShows90d: appointment.noShows90d,
        noShowRisk: appointment.noShowRisk,
      };
    });
  }
}
