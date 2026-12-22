export interface DashboardSummary {
  centerId: string;
  period: { from: string; to: string };
  slots: {
    released: number;
    recovered: number;
    inManagement: number;
    lost: number;
    lostNoOffers: number;
    recoveryRate: number | null;
  };
  offers: {
    total: number;
    accepted: number;
    rejected: number;
    unanswered: number;
    pending: number;
    acceptanceRate: number | null;
  };
  hours: {
    scheduled: number;
    lost: number;
    recovered: number;
    netLost: number;
    lostPercentage: number | null;
    netLostPercentage: number | null;
  };
  lostByReason: Array<{ reason: string; label: string; appointments: number; hours: number }>;
}

export interface OfferHistory {
  id: number;
  slotId: number;
  order: number;
  patientId: string;
  response: 'pending' | 'accepted' | 'rejected' | 'no_answer';
  reason: string;
  offeredAt: string;
  offeredBy: { id: string; name: string };
  answeredAt: string | null;
  answeredBy: { id: string; name: string } | null;
  slot: { startsAt: string; room: string; professional: string; specialty: string };
}

export interface OffersPage {
  items: OfferHistory[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Period {
  centerId: string;
  from: string;
  to: string;
}

export interface LostAppointment {
  id: string;
  patientId: string;
  startsAt: string;
  durationMin: number;
  specialty: string;
  professional: string;
  room: string;
  status: 'cancelled' | 'no_show';
  recoveredBy: string | null;
}

export interface LostAppointmentsPage {
  items: LostAppointment[];
  total: number;
  page: number;
  pageSize: number;
}
