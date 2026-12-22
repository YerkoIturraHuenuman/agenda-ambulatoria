export type LostReason =
  | 'no_show'
  | 'late_cancellation'
  | 'cancelled_no_notice_data'
  | 'released_slot_not_recovered'
  | 'recovered_slot';

export interface LostCase {
  status: string;
  hasSlot: boolean;
  slotStatus: string | null;
  hasCancelTransition: boolean;
}

export interface LostAppointment {
  id: string;
  patientId: string;
  startsAt: Date;
  durationMin: number;
  specialty: string;
  professional: string;
  room: string;
  status: string;
  recoveredBy: string | null;
}

export interface SlotsSummary {
  released: number;
  recovered: number;
  inManagement: number;
  lost: number;
  lostNoOffers: number;
  recoveryRate: number | null;
}

export interface OffersSummary {
  total: number;
  accepted: number;
  rejected: number;
  unanswered: number;
  pending: number;
  acceptanceRate: number | null;
}

export interface HoursSummary {
  scheduled: number;
  lost: number;
  recovered: number;
  netLost: number;
  lostPercentage: number | null;
  netLostPercentage: number | null;
}

export interface LostByReason {
  reason: LostReason;
  label: string;
  appointments: number;
  hours: number;
}

export interface DashboardSummary {
  slots: SlotsSummary;
  offers: OffersSummary;
  hours: HoursSummary;
  lostByReason: LostByReason[];
}

export interface OfferHistory {
  id: number;
  slotId: number;
  order: number;
  patientId: string;
  response: string;
  reason: string;
  offeredAt: Date;
  offeredBy: { id: string; name: string };
  answeredAt: Date | null;
  answeredBy: { id: string; name: string } | null;
  slot: { startsAt: Date; room: string; professional: string; specialty: string };
}
