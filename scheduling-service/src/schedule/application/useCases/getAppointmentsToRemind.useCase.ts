import { Injectable } from '@nestjs/common';
import { toLocalIso } from '@/shared/application/dto/localTime';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { NoShowRiskRules } from '../../domain/rules/noShowRisk.rules';
import { ScheduleQueryPort } from '../../domain/ports/scheduleQuery.port';
import { AttendanceHistoryPort } from '../../domain/ports/attendanceHistory.port';
import { ReminderCandidatesQuery, AppointmentToRemindDto } from '../dto/reminderCandidates.dto';
import { RemindersFilterMapper } from '../mappers/remindersFilter.mapper';

@Injectable()
export class GetAppointmentsToRemindUseCase {
  constructor(
    private readonly schedule: ScheduleQueryPort,
    private readonly history: AttendanceHistoryPort,
    private readonly clock: ClockPort,
  ) {}

  async execute(query: ReminderCandidatesQuery): Promise<AppointmentToRemindDto[]> {
    const filter = RemindersFilterMapper.toModel(query);
    const now = this.clock.now();
    const appointments = (await this.schedule.dayAppointments(filter.centerId, filter.date)).filter(
      (appointment) => appointment.status === 'scheduled' && appointment.startsAt.getTime() > now.getTime(),
    );
    const { from, to } = NoShowRiskRules.riskWindow(now);
    const noShows = await this.history.noShowsByPatient(
      [...new Set(appointments.map((appointment) => appointment.patientId))],
      from,
      to,
    );
    return appointments
      .map((appointment) => ({ appointment: appointment, noShows: noShows.get(appointment.patientId) ?? 0 }))
      .filter(({ noShows: noShowCount }) => noShowCount > 0)
      .map(({ appointment: appointment, noShows: noShowCount }) => ({
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        identifierType: appointment.identifierType,
        startsAt: toLocalIso(appointment.startsAt),
        professional: appointment.professionalName,
        specialty: appointment.specialtyName,
        room: appointment.room,
        noShows90d: noShowCount,
        noShowRisk: NoShowRiskRules.isNoShowRisk(noShowCount),
      }));
  }
}
