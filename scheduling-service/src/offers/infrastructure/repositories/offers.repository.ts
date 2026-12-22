import { Injectable } from '@nestjs/common';
import { DbService } from '@/shared/infrastructure/database/prisma/db.service';
import { Prisma } from '@/shared/infrastructure/database/prisma/generated/client';
import { NewOffer, Offer, RecordableResponse } from '../../domain/entities/offer.entity';
import { OffersRepositoryPort } from '../../domain/ports/offersRepository.port';
import { INCLUDE } from '../constants/offers.repository.constants';

const toOffer = (row: Prisma.OfferGetPayload<{ include: typeof INCLUDE }>): Offer => ({
  id: Number(row.id),
  slotId: Number(row.slotId),
  patientId: row.patientId,
  identifierType: row.waitlist.identifierType,
  waitlistId: Number(row.waitlistId),
  order: row.order,
  reason: row.reason,
  response: row.response as Offer['response'],
  offeredAt: row.offeredAt,
  offeredBy: row.offeredBy,
  answeredAt: row.answeredAt,
  answeredBy: row.answeredBy,
});

@Injectable()
export class OffersRepository extends OffersRepositoryPort {
  constructor(private readonly db: DbService) {
    super();
  }

  async create(offer: NewOffer, offeredAt: Date, offeredBy: string): Promise<Offer> {
    const created = await this.db.client.offer.create({
      data: {
        slotId: BigInt(offer.slotId),
        patientId: offer.patientId,
        waitlistId: BigInt(offer.waitlistId),
        order: offer.order,
        reason: offer.reason,
        offeredAt,
        offeredBy,
      },
      include: INCLUDE,
    });
    return toOffer(created);
  }

  async get(offerId: number): Promise<Offer | null> {
    const row = await this.db.client.offer.findUnique({ where: { id: BigInt(offerId) }, include: INCLUDE });
    return row ? toOffer(row) : null;
  }

  async getForUpdate(offerId: number): Promise<Offer | null> {
    return this.get(offerId);
  }

  async recordResponse(offerId: number, response: RecordableResponse, at: Date, answeredBy: string): Promise<Offer> {
    await this.db.client.offer.updateMany({
      where: { id: BigInt(offerId), response: 'pending' },
      data: { response, answeredAt: at, answeredBy: answeredBy },
    });
    return (await this.get(offerId))!;
  }

  async listBySlot(slotId: number): Promise<Offer[]> {
    const rows = await this.db.client.offer.findMany({
      where: { slotId: BigInt(slotId) },
      include: INCLUDE,
      orderBy: { order: 'asc' },
    });
    return rows.map(toOffer);
  }

  async getPendingBySlot(slotId: number): Promise<Offer | null> {
    const row = await this.db.client.offer.findFirst({
      where: { slotId: BigInt(slotId), response: 'pending' },
      include: INCLUDE,
    });
    return row ? toOffer(row) : null;
  }

  async patientsAlreadyOffered(slotId: number): Promise<string[]> {
    const rows = await this.db.client.offer.findMany({ where: { slotId: BigInt(slotId) }, select: { patientId: true } });
    return rows.map((row) => row.patientId);
  }

  async nextOrder(slotId: number): Promise<number> {
    const { _max } = await this.db.client.offer.aggregate({ where: { slotId: BigInt(slotId) }, _max: { order: true } });
    return (_max.order ?? 0) + 1;
  }
}
