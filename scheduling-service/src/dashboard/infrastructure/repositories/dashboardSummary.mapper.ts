import { DashboardSummary, LostReason } from '../../domain/entities/dashboardSummary.entity';
import { DashboardSummaryRules } from '../../domain/rules/dashboardSummary.rules';
import { REASON_LABEL } from '../../domain/constants/dashboardSummary.entity.constants';
import { hours } from './dashboardQuery.filters';

interface OfferGroup {
  response: string;
  _count: { _all: number };
}

interface MinutesGroup {
  origin: string;
  status: string;
  _sum: { durationMin: number | null };
}

interface LostRow {
  status: string;
  durationMin: number;
  slot: { status: string } | null;
  transitions: unknown[];
}

interface SummaryRows {
  slots: Omit<DashboardSummary['slots'], 'recoveryRate'>;
  offersByResponse: OfferGroup[];
  minutesByOrigin: MinutesGroup[];
  lostAppointments: LostRow[];
}

const sumMinutes = (groups: MinutesGroup[]): number => groups.reduce((total, group) => total + (group._sum.durationMin ?? 0), 0);

const toOfferTotals = (groups: OfferGroup[]): DashboardSummary['offers'] => {
  const countOf = (response: string) => groups.find((group) => group.response === response)?._count._all ?? 0;
  const total = groups.reduce((sum, group) => sum + group._count._all, 0);
  const pending = countOf('pending');
  const accepted = countOf('accepted');
  return {
    total,
    accepted,
    rejected: countOf('rejected'),
    unanswered: countOf('no_answer'),
    pending,
    acceptanceRate: DashboardSummaryRules.ratio(accepted, total - pending),
  };
};

const toHourTotals = (minutesByOrigin: MinutesGroup[], lostAppointments: LostRow[]): DashboardSummary['hours'] => {
  const scheduled = sumMinutes(minutesByOrigin.filter((group) => group.origin === 'schedule'));
  const recovered = sumMinutes(minutesByOrigin.filter((group) => group.origin === 'recovered_slot' && group.status !== 'cancelled'));
  const lost = lostAppointments.reduce((total, appointment) => total + appointment.durationMin, 0);
  const netLost = Math.max(lost - recovered, 0);
  return {
    scheduled: hours(scheduled),
    lost: hours(lost),
    recovered: hours(recovered),
    netLost: hours(netLost),
    lostPercentage: DashboardSummaryRules.ratio(lost, scheduled),
    netLostPercentage: DashboardSummaryRules.ratio(netLost, scheduled),
  };
};

const toLostByReason = (lostAppointments: LostRow[]): DashboardSummary['lostByReason'] => {
  const reasons = new Map<LostReason, { appointments: number; minutes: number }>();
  for (const appointment of lostAppointments) {
    const reason = DashboardSummaryRules.classifyLostReason({
      status: appointment.status,
      hasSlot: Boolean(appointment.slot),
      slotStatus: appointment.slot?.status ?? null,
      hasCancelTransition: appointment.transitions.length > 0,
    });
    const accumulated = reasons.get(reason) ?? { appointments: 0, minutes: 0 };
    reasons.set(reason, { appointments: accumulated.appointments + 1, minutes: accumulated.minutes + appointment.durationMin });
  }
  return [...reasons.entries()]
    .sort((first, second) => second[1].minutes - first[1].minutes)
    .map(([reason, totals]) => ({ reason, label: REASON_LABEL[reason], appointments: totals.appointments, hours: hours(totals.minutes) }));
};

export const toDashboardSummary = ({ slots, offersByResponse, minutesByOrigin, lostAppointments }: SummaryRows): DashboardSummary => ({
  slots: { ...slots, recoveryRate: DashboardSummaryRules.ratio(slots.recovered, slots.released) },
  offers: toOfferTotals(offersByResponse),
  hours: toHourTotals(minutesByOrigin, lostAppointments),
  lostByReason: toLostByReason(lostAppointments),
});
