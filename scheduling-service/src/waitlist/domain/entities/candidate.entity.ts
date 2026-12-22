import { WaitlistEntry } from './waitlistEntry';

export interface Candidate extends WaitlistEntry {
  position: number;
  reason: string;
}

export interface Skipped {
  patientId: string;
  priority: string;
  entryDate: string;
  reason: string;
}
