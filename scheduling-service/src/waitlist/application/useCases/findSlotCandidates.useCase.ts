import { Injectable } from '@nestjs/common';
import { toLocalIso } from '@/shared/application/dto/localTime';
import { Candidate, Skipped } from '../../domain/entities/candidate.entity';
import { WaitlistRules } from '../../domain/rules/waitlist.rules';
import { WaitlistRepositoryPort } from '../../domain/ports/waitlistRepository.port';
import { FindCandidatesInput, CandidatesResult } from '../dto/candidates.dto';
import { DEFAULT_LIMIT, MAX_LIMIT } from '../constants/findSlotCandidates.useCase.constants';

@Injectable()
export class FindSlotCandidatesUseCase {
  constructor(private readonly waitlist: WaitlistRepositoryPort) {}

  async execute(input: FindCandidatesInput): Promise<CandidatesResult> {
    const limit = Math.min(Math.max(input.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
    const criteria = {
      centerId: input.centerId,
      specialtyCode: input.specialtyCode,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      excludePatientIds: input.excludePatientIds ?? [],
    };

    const entries = await this.waitlist.findCandidates(criteria, limit);
    const totalEligible = await this.waitlist.countEligible(criteria);
    const conflicts = await this.waitlist.findSkippedByConflict(criteria, 20);

    const candidates: Candidate[] = entries.map((entry, index) => ({
      ...entry,
      position: index + 1,
      reason: WaitlistRules.explainPosition(entry, index + 1, totalEligible),
    }));

    const skipped: Skipped[] = conflicts.map((conflict) => ({
      patientId: conflict.patientId,
      priority: conflict.priority,
      entryDate: conflict.entryDate,
      reason: `Ya tiene la cita ${conflict.appointmentId} a las ${toLocalIso(conflict.appointmentStartsAt).slice(11, 16)}, que se cruza con este cupo.`,
    }));

    return { candidates, totalEligible, skipped };
  }
}
