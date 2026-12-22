import type { OfferResponse } from '@/utils/offer-responses';

export interface Slot {
  id: number;
  appointmentId: string;
  centerId: string;
  professional: { id: string; name: string };
  room: string;
  specialty: { code: number; name: string };
  startsAt: string;
  endsAt: string;
  status: 'open' | 'recovered';
  active: boolean;
  releasedAt: string;
  offers: { total: number; pending: { id: number; patientId: string } | null };
}

export interface Candidate {
  position: number;
  waitlistId: number;
  patientId: string;
  identifierType: number;
  priority: string;
  entryDate: string;
  reason: string;
}

export interface Skipped {
  patientId: string;
  priority: string;
  entryDate: string;
  reason: string;
}

export interface SlotCandidates {
  slot: Slot;
  totalEligible: number;
  candidates: Candidate[];
  skipped: Skipped[];
}

export type SlotStatusFilter = 'open' | 'recovered' | 'all';

export type SlotOrder = 'asc' | 'desc';

export interface SlotListFilters {
  centerId: string;
  status: SlotStatusFilter;
  professionalId: string;
  date: string;
  hour: string;
  order: SlotOrder;
  page: number;
}

export interface SlotsPage {
  items: Slot[];
  total: number;
  page: number;
  pageSize: number;
  professionals: Array<{ id: string; name: string }>;
}

export type RecordableResponse = Exclude<OfferResponse, 'pending'>;

export interface Offer {
  id: number;
  slotId: number;
  order: number;
  patientId: string;
  reason: string;
  response: OfferResponse;
  offeredAt: string;
  offeredBy: string;
  answeredAt: string | null;
  answeredBy: string | null;
}

export interface RecordedResponse {
  offer: Offer;
  nextOffer: Offer | null;
  noMoreCandidates: boolean;
  createdAppointment: { id: string } | null;
  slot: Slot;
}

export type Confirmation = { type: 'offer'; patientId: string } | { type: 'response'; offer: Offer; response: RecordableResponse };

export interface ConfirmationDialog {
  title: string;
  description: string;
  confirm: string;
  danger: boolean;
}
