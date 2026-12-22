import { WaitlistEntry } from '../entities/waitlistEntry';

export interface CandidatesCriteria {
  centerId: string;
  specialtyCode: number;
  startsAt: Date;
  endsAt: Date;
  excludePatientIds: string[];
}

export abstract class WaitlistRepositoryPort {
  abstract findCandidates(criteria: CandidatesCriteria, limit: number): Promise<WaitlistEntry[]>;
  abstract countEligible(criteria: CandidatesCriteria): Promise<number>;
  abstract findSkippedByConflict(
    criteria: CandidatesCriteria,
    limit: number,
  ): Promise<Array<WaitlistEntry & { appointmentId: string; appointmentStartsAt: Date }>>;
  abstract list(
    filter: { centerId: string; specialtyCode?: number },
    limit: number,
    offset: number,
  ): Promise<{ items: WaitlistEntry[]; total: number }>;

  abstract markAssigned(patientId: string, centerId: string, specialtyCode: number): Promise<void>;
}
