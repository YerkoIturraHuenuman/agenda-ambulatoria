import { OfferSlot } from '../entities/offerSlot.entity';
import { SlotFilter, SlotProfessional, SlotsPage } from '../entities/slotFilter.entity';

export abstract class ReadSlotsPort {
  abstract get(slotId: number): Promise<OfferSlot | null>;
  abstract getForUpdate(slotId: number): Promise<OfferSlot | null>;
  abstract list(filter: SlotFilter): Promise<SlotsPage>;
  abstract professionals(centerId: string): Promise<SlotProfessional[]>;
}
