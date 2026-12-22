import { OfferSlot } from '../entities/offerSlot.entity';
import { SlotCandidates } from '../entities/offerCandidate.entity';

export abstract class CandidatesPort {
  abstract find(slot: OfferSlot, options: { excludePatientIds: string[]; limit?: number }): Promise<SlotCandidates>;
}
