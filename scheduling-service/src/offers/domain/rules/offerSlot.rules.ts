import { OfferSlot } from '../entities/offerSlot.entity';

export abstract class OfferSlotRules {
  static isOfferable(slot: Pick<OfferSlot, 'status' | 'startsAt'>, now: Date): boolean {
    return slot.status === 'open' && slot.startsAt.getTime() > now.getTime();
  }
}
