export interface OfferCandidate {
  position: number;
  waitlistId: number;
  patientId: string;
  identifierType: number;
  priority: string;
  entryDate: string;
  reason: string;
}

export interface OfferSkipped {
  patientId: string;
  priority: string;
  entryDate: string;
  reason: string;
}

export interface SlotCandidates {
  candidates: OfferCandidate[];
  totalEligible: number;
  skipped: OfferSkipped[];
}
