import { Injectable } from '@nestjs/common';
import { toLocalIso } from '@/shared/application/dto/localTime';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { toScheduleRooms } from '../mappers/scheduleRooms.mapper';
import { NoShowRiskRules } from '../../domain/rules/noShowRisk.rules';
import { ScheduleQueryPort } from '../../domain/ports/scheduleQuery.port';
import { AttendanceHistoryPort } from '../../domain/ports/attendanceHistory.port';
import { DailyScheduleDto } from '../dto/dailySchedule.dto';
import { GetScheduleQuery } from '../dto/getSchedule.query';
import { ScheduleFilterMapper } from '../mappers/scheduleFilter.mapper';

@Injectable()
export class GetDailyScheduleUseCase {
  constructor(
    private readonly schedule: ScheduleQueryPort,
    private readonly history: AttendanceHistoryPort,
    private readonly clock: ClockPort,
  ) {}

  async execute(query: GetScheduleQuery): Promise<DailyScheduleDto> {
    const now = this.clock.now();
    const filter = ScheduleFilterMapper.toModel(query);
    const { from, to } = NoShowRiskRules.riskWindow(now);
    const patientIds = filter.riskOnly ? await this.patientsAtRisk(filter.centerId, filter.date, from, to) : undefined;
    const page = await this.schedule.schedulePage({ ...filter, patientIds });

    const patients = [...new Set(page.appointments.map((appointment) => appointment.patientId))];
    const noShows = await this.history.noShowsByPatient(patients, from, to);

    return {
      date: filter.date,
      centerId: filter.centerId,
      referenceDate: toLocalIso(now),
      summary: page.summary,
      rooms: toScheduleRooms(page.appointments, noShows),
      nextCursor: page.nextOffset !== null ? String(page.nextOffset) : null,
      professionals: page.professionals,
      hours: page.hours,
    };
  }

  private async patientsAtRisk(centerId: string, date: string, from: string, to: string): Promise<string[]> {
    const patients = await this.schedule.dayPatientIds(centerId, date);
    const noShows = await this.history.noShowsByPatient(patients, from, to);
    return patients.filter((id) => NoShowRiskRules.isNoShowRisk(noShows.get(id) ?? 0));
  }
}
