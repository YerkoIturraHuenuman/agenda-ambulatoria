import { Injectable } from '@nestjs/common';
import { DbService } from '@/shared/infrastructure/database/prisma/db.service';
import type { Prisma } from '@/shared/infrastructure/database/prisma/generated/client';
import { LostAppointment, LostReason, OfferHistory, DashboardSummary } from '../../domain/entities/dashboardSummary.entity';
import { DashboardFilter, DashboardQueryPort } from '../../domain/ports/dashboardQuery.port';
import { containsText, inPeriod, lostReasonFilter, stillOfferable } from './dashboardQuery.filters';
import { toDashboardSummary } from './dashboardSummary.mapper';

@Injectable()
export class DashboardQueryRepository extends DashboardQueryPort {
  constructor(private readonly db: DbService) {
    super();
  }

  async summary(filter: DashboardFilter, now: Date): Promise<DashboardSummary> {
    const [slots, offersByResponse, minutesByOrigin, lostAppointments] = await Promise.all([
      this.countSlots(filter, now),
      this.db.client.offer.groupBy({ by: ['response'], where: { slot: this.periodSlots(filter) }, _count: { _all: true } }),
      this.db.client.appointment.groupBy({
        by: ['origin', 'status'],
        where: { centerId: filter.centerId, startsAt: inPeriod(filter) },
        _sum: { durationMin: true },
      }),
      this.findLost(filter, now),
    ]);
    return toDashboardSummary({ slots, offersByResponse, minutesByOrigin, lostAppointments });
  }

  private periodSlots(filter: DashboardFilter): Prisma.SlotWhereInput {
    return { centerId: filter.centerId, startsAt: inPeriod(filter) };
  }

  private async countSlots(filter: DashboardFilter, now: Date) {
    const period = inPeriod(filter);
    const periodSlots = this.periodSlots(filter);
    const expiredOpen: Prisma.SlotWhereInput = { ...periodSlots, status: 'open', startsAt: { ...period, lte: now } };
    const [released, recovered, inManagement, lost, lostNoOffers] = await Promise.all([
      this.db.client.slot.count({ where: periodSlots }),
      this.db.client.slot.count({ where: { ...periodSlots, status: 'recovered' } }),
      this.db.client.slot.count({ where: { ...periodSlots, status: 'open', startsAt: { ...period, gt: now } } }),
      this.db.client.slot.count({ where: expiredOpen }),
      this.db.client.slot.count({ where: { ...expiredOpen, offers: { none: {} } } }),
    ]);
    return { released, recovered, inManagement, lost, lostNoOffers };
  }

  private findLost(filter: DashboardFilter, now: Date) {
    return this.db.client.appointment.findMany({
      where: { centerId: filter.centerId, origin: 'schedule', status: { in: ['cancelled', 'no_show'] }, startsAt: inPeriod(filter), NOT: stillOfferable(now) },
      select: {
        status: true,
        durationMin: true,
        slot: { select: { status: true } },
        transitions: { where: { to: 'cancelled' }, select: { id: true }, take: 1 },
      },
    });
  }

  async lostAppointments(
    filter: DashboardFilter & { search?: string },
    reason: LostReason,
    limit: number,
    offset: number,
    now: Date,
  ): Promise<{ items: LostAppointment[]; total: number }> {
    const search = filter.search?.trim();
    const where: Prisma.AppointmentWhereInput = {
      centerId: filter.centerId,
      origin: 'schedule',
      startsAt: inPeriod(filter),
      ...lostReasonFilter(reason),
      NOT: stillOfferable(now),
      ...(search && {
        OR: [
          { id: containsText(search) },
          { patientId: containsText(search) },
          { room: containsText(search) },
          { specialty: { name: containsText(search) } },
          { professional: { name: containsText(search) } },
        ],
      }),
    };
    const [rows, total] = await Promise.all([
      this.db.client.appointment.findMany({
        where,
        include: {
          professional: { select: { name: true } },
          specialty: { select: { name: true } },
          slot: { select: { offers: { where: { response: 'accepted' }, select: { patientId: true }, take: 1 } } },
        },
        orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
        take: limit,
        skip: offset,
      }),
      this.db.client.appointment.count({ where }),
    ]);
    return {
      total,
      items: rows.map((appointment) => ({
        id: appointment.id,
        patientId: appointment.patientId,
        startsAt: appointment.startsAt,
        durationMin: appointment.durationMin,
        specialty: appointment.specialty.name,
        professional: appointment.professional.name,
        room: appointment.room,
        status: appointment.status,
        recoveredBy: appointment.slot?.offers[0]?.patientId ?? null,
      })),
    };
  }

  async offersHistory(
    filter: DashboardFilter & { response?: string; search?: string },
    limit: number,
    offset: number,
  ): Promise<{ items: OfferHistory[]; total: number }> {
    const search = filter.search?.trim();
    const where: Prisma.OfferWhereInput = {
      slot: { centerId: filter.centerId, startsAt: inPeriod(filter) },
      ...(filter.response && { response: filter.response }),
      ...(search && {
        OR: [
          { patientId: containsText(search) },
          { slot: { room: containsText(search) } },
          { slot: { specialty: { name: containsText(search) } } },
          { slot: { professional: { name: containsText(search) } } },
          { offeredByUser: { name: containsText(search) } },
        ],
      }),
    };
    const [rows, total] = await Promise.all([
      this.db.client.offer.findMany({
        where,
        include: {
          slot: { include: { professional: { select: { name: true } }, specialty: { select: { name: true } } } },
          offeredByUser: { select: { name: true } },
          answeredByUser: { select: { name: true } },
        },
        orderBy: [{ offeredAt: 'desc' }, { id: 'desc' }],
        take: limit,
        skip: offset,
      }),
      this.db.client.offer.count({ where }),
    ]);

    return {
      total,
      items: rows.map((offer) => ({
        id: Number(offer.id),
        slotId: Number(offer.slotId),
        order: offer.order,
        patientId: offer.patientId,
        response: offer.response as OfferHistory['response'],
        reason: offer.reason,
        offeredAt: offer.offeredAt,
        offeredBy: { id: offer.offeredBy, name: offer.offeredByUser.name },
        answeredAt: offer.answeredAt,
        answeredBy: offer.answeredBy ? { id: offer.answeredBy, name: offer.answeredByUser!.name } : null,
        slot: {
          startsAt: offer.slot.startsAt,
          room: offer.slot.room,
          professional: offer.slot.professional.name,
          specialty: offer.slot.specialty.name,
        },
      })),
    };
  }
}
