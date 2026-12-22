import { Candidate, Skipped } from '../../domain/entities/candidate.entity';

export interface FindCandidatesInput {
  centerId: string;
  specialtyCode: number;
  startsAt: Date;
  endsAt: Date;
  excludePatientIds?: string[];
  limit?: number;
}

export interface CandidatesResult {
  candidates: Candidate[];
  totalEligible: number;
  skipped: Skipped[];
}
