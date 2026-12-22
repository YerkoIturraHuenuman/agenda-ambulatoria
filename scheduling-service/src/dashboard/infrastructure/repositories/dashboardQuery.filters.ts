import { addDays } from '@/shared/application/dto/localTime';
import type { Prisma } from '@/shared/infrastructure/database/prisma/generated/client';
import { LostReason } from '../../domain/entities/dashboardSummary.entity';
import { DashboardFilter } from '../../domain/ports/dashboardQuery.port';

export const hours = (minutes: number): number => Math.round((minutes / 60) * 10) / 10;

export const lostReasonFilter = (reason: LostReason): Prisma.AppointmentWhereInput => {
  switch (reason) {
    case 'no_show':
      return { status: 'no_show' };
    case 'recovered_slot':
      return { status: 'cancelled', slot: { is: { status: 'recovered' } } };
    case 'released_slot_not_recovered':
      return { status: 'cancelled', slot: { is: { status: { not: 'recovered' } } } };
    case 'late_cancellation':
      return { status: 'cancelled', slot: { is: null }, transitions: { some: { to: 'cancelled' } } };
    case 'cancelled_no_notice_data':
      return { status: 'cancelled', slot: { is: null }, transitions: { none: { to: 'cancelled' } } };
  }
};

export const stillOfferable = (now: Date): Prisma.AppointmentWhereInput => ({
  startsAt: { gt: now },
  slot: { is: { status: 'open' } },
});

export const inPeriod = (filter: DashboardFilter): Prisma.DateTimeFilter => {
  const from = new Date(`${filter.from}T00:00:00Z`);
  return { gte: from, lt: addDays(new Date(`${filter.to}T00:00:00Z`), 1) };
};

export const containsText = (text: string) => ({ contains: text, mode: 'insensitive' as const });
