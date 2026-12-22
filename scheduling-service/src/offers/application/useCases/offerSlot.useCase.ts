import { Injectable } from '@nestjs/common';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { UnitOfWorkPort } from '@/shared/application/ports/unitOfWork.port';
import { OfferSlot } from '../../domain/entities/offerSlot.entity';
import { OfferSlotRules } from '../../domain/rules/offerSlot.rules';
import { Offer } from '../../domain/entities/offer.entity';
import { SlotNotAvailableError } from '../../domain/errors/slotNotAvailable.error';
import { SlotNotFoundError } from '../../domain/errors/slotNotFound.error';
import { PendingOfferError, NoCandidatesError } from '../../domain/errors/offerErrors';
import { CandidatesPort } from '../../domain/ports/candidates.port';
import { ReadSlotsPort } from '../../domain/ports/readSlots.port';
import { OffersRepositoryPort } from '../../domain/ports/offersRepository.port';
import { toOfferDto, OfferDto } from '../dto/offer.dto';

@Injectable()
export class OfferSlotUseCase {
  constructor(
    private readonly slots: ReadSlotsPort,
    private readonly offers: OffersRepositoryPort,
    private readonly candidates: CandidatesPort,
    private readonly unitOfWork: UnitOfWorkPort,
    private readonly clock: ClockPort,
  ) {}

  async execute(slotId: number, userId: string): Promise<OfferDto> {
    return this.unitOfWork.run(async () => {
      const slot = await this.slots.getForUpdate(slotId);
      if (!slot) throw new SlotNotFoundError(slotId);

      const now = this.clock.now();
      if (!OfferSlotRules.isOfferable(slot, now)) {
        throw new SlotNotAvailableError(slot.id, slot.status === 'recovered' ? 'recovered' : 'expired');
      }
      const pending = await this.offers.getPendingBySlot(slot.id);
      if (pending) throw new PendingOfferError(slot.id, pending.patientId);

      const offer = await this.offerToNext(slot, userId, now);
      if (!offer) throw new NoCandidatesError(slot.id);
      return toOfferDto(offer);
    });
  }

  async offerToNext(slot: OfferSlot, userId: string, now: Date): Promise<Offer | null> {
    const alreadyOffered = await this.offers.patientsAlreadyOffered(slot.id);
    const { candidates } = await this.candidates.find(slot, { excludePatientIds: alreadyOffered, limit: 1 });
    const first = candidates[0];
    if (!first) return null;

    const order = await this.offers.nextOrder(slot.id);
    return this.offers.create(
      { slotId: slot.id, patientId: first.patientId, waitlistId: first.waitlistId, order, reason: first.reason },
      now,
      userId,
    );
  }
}
