import { Injectable } from '@nestjs/common';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { UnitOfWorkPort } from '@/shared/application/ports/unitOfWork.port';
import { OfferRules } from '../../domain/rules/offer.rules';
import { OfferSlotRules } from '../../domain/rules/offerSlot.rules';
import { SlotNotAvailableError } from '../../domain/errors/slotNotAvailable.error';
import { OfferNotFoundError, OfferAlreadyAnsweredError } from '../../domain/errors/offerErrors';
import { ReadSlotsPort } from '../../domain/ports/readSlots.port';
import { OffersRepositoryPort } from '../../domain/ports/offersRepository.port';
import { SlotRecoveryPort } from '../../domain/ports/slotRecovery.port';
import { toSlotDto } from '../dto/slot.dto';
import { toOfferDto, RecordResponseBody, RecordedResponseDto } from '../dto/offer.dto';
import { OfferSlotUseCase } from './offerSlot.useCase';
import { OfferAnswerMapper } from '../mappers/offerAnswer.mapper';

@Injectable()
export class RecordOfferResponseUseCase {
  constructor(
    private readonly slots: ReadSlotsPort,
    private readonly offers: OffersRepositoryPort,
    private readonly recovery: SlotRecoveryPort,
    private readonly offerSlot: OfferSlotUseCase,
    private readonly unitOfWork: UnitOfWorkPort,
    private readonly clock: ClockPort,
  ) {}

  async execute(offerId: number, body: RecordResponseBody, userId: string): Promise<RecordedResponseDto> {
    const answer = OfferAnswerMapper.toModel(body);
    return this.unitOfWork.run(async () => {
      const known = await this.offers.get(offerId);
      if (!known) throw new OfferNotFoundError(offerId);

      const slot = (await this.slots.getForUpdate(known.slotId))!;
      const offer = (await this.offers.getForUpdate(offerId))!;
      if (offer.response !== 'pending') throw new OfferAlreadyAnsweredError(offer.id, offer.response);

      const now = this.clock.now();
      const effect = OfferRules.responseEffect(answer.response);
      let createdAppointment: { id: string } | null = null;
      let nextOffer = null;

      if (effect === 'recover_slot') {
        if (!OfferSlotRules.isOfferable(slot, now)) {
          throw new SlotNotAvailableError(slot.id, slot.status === 'recovered' ? 'recovered' : 'expired');
        }
      }
      const recorded = await this.offers.recordResponse(offer.id, answer.response, now, userId);

      if (effect === 'recover_slot') {
        const { appointmentId } = await this.recovery.recover({
          slotId: slot.id,
          patientId: offer.patientId,
          identifierType: offer.identifierType,
          centerId: slot.centerId,
          specialtyCode: slot.specialtyCode,
        });
        createdAppointment = { id: appointmentId };
      } else if (OfferSlotRules.isOfferable(slot, now)) {
        nextOffer = await this.offerSlot.offerToNext(slot, userId, now);
      }

      const currentSlot = (await this.slots.get(slot.id))!;
      return {
        offer: toOfferDto(recorded),
        nextOffer: nextOffer && toOfferDto(nextOffer),
        noMoreCandidates: effect === 'pass_to_next' && !nextOffer,
        createdAppointment,
        slot: toSlotDto(currentSlot, now),
      };
    });
  }
}
