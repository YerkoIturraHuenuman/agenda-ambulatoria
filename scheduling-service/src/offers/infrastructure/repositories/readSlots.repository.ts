import { Injectable } from '@nestjs/common';
import { DbService } from '@/shared/infrastructure/database/prisma/db.service';
import { Prisma } from '@/shared/infrastructure/database/prisma/generated/client';
import { OfferSlot } from '../../domain/entities/offerSlot.entity';
import { SlotFilter, SlotProfessional, SlotsPage } from '../../domain/entities/slotFilter.entity';
import { ReadSlotsPort } from '../../domain/ports/readSlots.port';
import { INCLUDE } from '../constants/readSlots.repository.constants';

const toOfferSlot = (row: Prisma.SlotGetPayload<{ include: typeof INCLUDE }>): OfferSlot => ({
  id: Number(row.id),
  appointmentId: row.appointmentId,
  centerId: row.centerId,
  professionalId: row.professionalId,
  professionalName: row.professional.name,
  room: row.room,
  specialtyCode: row.specialtyCode,
  specialtyName: row.specialty.name,
  startsAt: row.startsAt,
  endsAt: row.endsAt,
  status: row.status as OfferSlot['status'],
  releasedAt: row.releasedAt,
  offersTotal: row._count.offers,
  pendingOffer: row.offers[0] ? { id: Number(row.offers[0].id), patientId: row.offers[0].patientId } : null,
});

@Injectable()
export class ReadSlotsRepository extends ReadSlotsPort {
  constructor(private readonly db: DbService) {
    super();
  }

  async get(slotId: number): Promise<OfferSlot | null> {
    const row = await this.db.client.slot.findUnique({ where: { id: BigInt(slotId) }, include: INCLUDE });
    return row ? toOfferSlot(row) : null;
  }

  async getForUpdate(slotId: number): Promise<OfferSlot | null> {
    return this.get(slotId);
  }

  async list(filter: SlotFilter): Promise<SlotsPage> {
    const where: Prisma.SlotWhereInput = {
      centerId: filter.centerId,
      ...(filter.status && { status: filter.status }),
      ...(filter.professionalId && { professionalId: filter.professionalId }),
      ...((filter.startsFrom || filter.startsBefore) && {
        startsAt: { ...(filter.startsFrom && { gte: filter.startsFrom }), ...(filter.startsBefore && { lt: filter.startsBefore }) },
      }),
    };
    const [rows, total] = await Promise.all([
      this.db.client.slot.findMany({
        where,
        include: INCLUDE,
        orderBy: [{ startsAt: filter.order }, { id: filter.order }],
        skip: (filter.page - 1) * filter.pageSize,
        take: filter.pageSize,
      }),
      this.db.client.slot.count({ where }),
    ]);
    return { items: rows.map(toOfferSlot), total };
  }

  async professionals(centerId: string): Promise<SlotProfessional[]> {
    return this.db.client.professional.findMany({
      where: { slots: { some: { centerId } } },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
  }
}
