import { Injectable } from '@nestjs/common';
import { addDays } from '@/shared/application/dto/localTime';
import { DbService } from '@/shared/infrastructure/database/prisma/db.service';
import { DailyAppointment } from '../../domain/entities/dailyAppointment.entity';
import { SchedulePageCriteria, SchedulePageResult, ScheduleQueryPort } from '../../domain/ports/scheduleQuery.port';
import type { Prisma } from '@/shared/infrastructure/database/prisma/generated/client';
import { ROW_INCLUDE } from '../constants/scheduleQuery.repository.constants';
import { toDailyAppointment } from './dailyAppointment.mapper';
import { buildScheduleFilters, toStatusSummary } from './scheduleQuery.filters';

@Injectable()
export class ScheduleQueryRepository extends ScheduleQueryPort {
  constructor(private readonly db: DbService) {
    super();
  }

  private async recoveredFrom(rows: Array<{ id: string; origin: string }>): Promise<Map<string, string>> {
    const ids = rows.filter((row) => row.origin === 'recovered_slot').map((row) => row.id);
    if (!ids.length) return new Map();
    const slots = await this.db.client.slot.findMany({
      where: { recoveredAppointmentId: { in: ids } },
      select: { recoveredAppointmentId: true, appointment: { select: { patientId: true } } },
    });
    return new Map(slots.map((slot) => [slot.recoveredAppointmentId!, slot.appointment.patientId]));
  }

  async dayAppointments(centerId: string, date: string, professionalId?: string): Promise<DailyAppointment[]> {
    const from = new Date(`${date}T00:00:00Z`);
    const rows = await this.db.client.appointment.findMany({
      where: { centerId, startsAt: { gte: from, lt: addDays(from, 1) }, ...(professionalId && { professionalId }) },
      include: ROW_INCLUDE,
      orderBy: [{ room: 'asc' }, { startsAt: 'asc' }, { id: 'asc' }],
    });
    const recoveredFrom = await this.recoveredFrom(rows);
    return rows.map((row) => toDailyAppointment(row, recoveredFrom));
  }

  async dayPatientIds(centerId: string, date: string): Promise<string[]> {
    const from = new Date(`${date}T00:00:00Z`);
    const rows = await this.db.client.appointment.groupBy({
      by: ['patientId'],
      where: { centerId, startsAt: { gte: from, lt: addDays(from, 1) } },
    });
    return rows.map((row) => row.patientId);
  }

  async schedulePage(criteria: SchedulePageCriteria): Promise<SchedulePageResult> {
    const { dayFilter, scopeFilter, pageFilter } = buildScheduleFilters(criteria);
    const [statusRows, professionalRows, hourRows, groupRows] = await Promise.all([
      this.db.client.appointment.groupBy({ by: ['status'], where: scopeFilter, _count: { _all: true } }),
      this.db.client.appointment.groupBy({ by: ['professionalId'], where: dayFilter, _count: { _all: true } }),
      this.db.client.appointment.groupBy({ by: ['startsAt'], where: dayFilter }),
      this.db.client.appointment.groupBy({
        by: ['room', 'professionalId'],
        where: pageFilter,
        orderBy: [{ room: 'asc' }, { professionalId: 'asc' }],
        skip: criteria.offset,
        take: criteria.limit + 1,
      }),
    ]);

    const [rows, professionals] = await Promise.all([
      this.appointmentsOfGroups(pageFilter, groupRows.slice(0, criteria.limit)),
      this.professionalsByIds(professionalRows.map((row) => row.professionalId)),
    ]);
    const recoveredFrom = await this.recoveredFrom(rows);
    const hasMore = groupRows.length > criteria.limit;

    return {
      appointments: rows.map((row) => toDailyAppointment(row, recoveredFrom)),
      nextOffset: hasMore ? criteria.offset + criteria.limit : null,
      summary: toStatusSummary(statusRows),
      professionals,
      hours: [...new Set(hourRows.map((row) => row.startsAt.getUTCHours()))].sort((first, second) => first - second),
    };
  }

  private async appointmentsOfGroups(pageFilter: Prisma.AppointmentWhereInput, groups: { room: string; professionalId: string }[]) {
    if (!groups.length) return [];
    return this.db.client.appointment.findMany({
      where: { ...pageFilter, OR: groups.map((group) => ({ room: group.room, professionalId: group.professionalId })) },
      include: ROW_INCLUDE,
      orderBy: [{ room: 'asc' }, { professionalId: 'asc' }, { startsAt: 'asc' }, { id: 'asc' }],
    });
  }

  private async professionalsByIds(professionalIds: string[]) {
    if (!professionalIds.length) return [];
    return this.db.client.professional.findMany({
      where: { id: { in: professionalIds } },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
  }
}
