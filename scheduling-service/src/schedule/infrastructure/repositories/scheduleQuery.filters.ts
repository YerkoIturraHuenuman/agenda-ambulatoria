import { addDays } from '@/shared/application/dto/localTime';
import type { Prisma } from '@/shared/infrastructure/database/prisma/generated/client';
import { SchedulePageCriteria } from '../../domain/ports/scheduleQuery.port';
import { HOUR_MS } from '../constants/scheduleQuery.repository.constants';

export function buildScheduleFilters(criteria: SchedulePageCriteria) {
  const dayStart = new Date(`${criteria.date}T00:00:00Z`);
  const dayFilter: Prisma.AppointmentWhereInput = { centerId: criteria.centerId, startsAt: { gte: dayStart, lt: addDays(dayStart, 1) } };
  const hourStart = criteria.hour === undefined ? undefined : new Date(dayStart.getTime() + criteria.hour * HOUR_MS);
  const scopeFilter: Prisma.AppointmentWhereInput = {
    ...dayFilter,
    ...(hourStart && { startsAt: { gte: hourStart, lt: new Date(hourStart.getTime() + HOUR_MS) } }),
    ...(criteria.professionalId && { professionalId: criteria.professionalId }),
    ...(criteria.patientIds && { patientId: { in: criteria.patientIds } }),
  };
  const pageFilter: Prisma.AppointmentWhereInput = { ...scopeFilter, ...(criteria.status && { status: criteria.status }) };
  return { dayFilter, scopeFilter, pageFilter };
}

export function toStatusSummary(statusRows: { status: string; _count: { _all: number } }[]) {
  const byStatus: Record<string, number> = {};
  let total = 0;
  for (const row of statusRows) {
    byStatus[row.status] = row._count._all;
    total += row._count._all;
  }
  return { total, byStatus };
}
