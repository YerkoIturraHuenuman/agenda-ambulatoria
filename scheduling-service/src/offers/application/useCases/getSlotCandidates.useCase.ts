import { Injectable } from '@nestjs/common';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { OfferSlotRules } from '../../domain/rules/offerSlot.rules';
import { SlotNotAvailableError } from '../../domain/errors/slotNotAvailable.error';
import { SlotNotFoundError } from '../../domain/errors/slotNotFound.error';
import { CandidatesPort } from '../../domain/ports/candidates.port';
import { OffersRepositoryPort } from '../../domain/ports/offersRepository.port';
import { ReadSlotsPort } from '../../domain/ports/readSlots.port';
import { SlotCandidatesDto } from '../dto/slotCandidates.dto';
import { toSlotDto } from '../dto/slot.dto';

@Injectable()
export class GetSlotCandidatesUseCase {
  constructor(
    private readonly slots: ReadSlotsPort,
    private readonly candidates: CandidatesPort,
    private readonly offers: OffersRepositoryPort,
    private readonly clock: ClockPort,
  ) {}

  async execute(slotId: number, limit?: number): Promise<SlotCandidatesDto> {
    const slot = await this.slots.get(slotId);
    if (!slot) throw new SlotNotFoundError(slotId);

    const now = this.clock.now();
    if (!OfferSlotRules.isOfferable(slot, now)) {
      throw new SlotNotAvailableError(slot.id, slot.status === 'recovered' ? 'recovered' : 'expired');
    }

    const excludePatientIds = await this.offers.patientsAlreadyOffered(slot.id);
    const found = await this.candidates.find(slot, { excludePatientIds, limit });
    return { slot: toSlotDto(slot, now), ...found };
  }
}
