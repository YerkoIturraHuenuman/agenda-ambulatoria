import { NewOffer, Offer, RecordableResponse } from '../entities/offer.entity';

export abstract class OffersRepositoryPort {
  abstract create(offer: NewOffer, offeredAt: Date, offeredBy: string): Promise<Offer>;
  abstract get(offerId: number): Promise<Offer | null>;
  abstract getForUpdate(offerId: number): Promise<Offer | null>;
  abstract recordResponse(offerId: number, response: RecordableResponse, at: Date, answeredBy: string): Promise<Offer>;
  abstract listBySlot(slotId: number): Promise<Offer[]>;
  abstract getPendingBySlot(slotId: number): Promise<Offer | null>;
  abstract patientsAlreadyOffered(slotId: number): Promise<string[]>;
  abstract nextOrder(slotId: number): Promise<number>;
}
