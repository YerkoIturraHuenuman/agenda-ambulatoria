import { Injectable } from '@nestjs/common';
import { FindSlotCandidatesUseCase } from '@/waitlist/application/useCases/findSlotCandidates.useCase';
import { OfferSlot } from '../../domain/entities/offerSlot.entity';
import { SlotCandidates } from '../../domain/entities/offerCandidate.entity';
import { CandidatesPort } from '../../domain/ports/candidates.port';

@Injectable()
export class WaitlistCandidatesService extends CandidatesPort {
  constructor(private readonly findCandidates: FindSlotCandidatesUseCase) {
    super();
  }

  async find(
    slot: OfferSlot,
    options: { excludePatientIds: string[]; limit?: number },
  ): Promise<SlotCandidates> {
    const found = await this.findCandidates.execute({
      centerId: slot.centerId,
      specialtyCode: slot.specialtyCode,
      startsAt: slot.startsAt,
      endsAt: slot.endsAt,
      excludePatientIds: options.excludePatientIds,
      limit: options.limit,
    });
    return {
      totalEligible: found.totalEligible,
      candidates: found.candidates.map((candidate) => ({
        position: candidate.position,
        waitlistId: candidate.id,
        patientId: candidate.patientId,
        identifierType: candidate.identifierType,
        priority: candidate.priority,
        entryDate: candidate.entryDate,
        reason: candidate.reason,
      })),
      skipped: found.skipped,
    };
  }
}
