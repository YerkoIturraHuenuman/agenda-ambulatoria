import { LostCase, LostReason } from '../entities/dashboardSummary.entity';

export abstract class DashboardSummaryRules {
  static classifyLostReason(lostCase: LostCase): LostReason {
    if (lostCase.status === 'no_show') return 'no_show';
    if (lostCase.slotStatus === 'recovered') return 'recovered_slot';
    if (lostCase.hasSlot) return 'released_slot_not_recovered';
    return lostCase.hasCancelTransition ? 'late_cancellation' : 'cancelled_no_notice_data';
  }

  static ratio(part: number, total: number): number | null {
    return total > 0 ? Math.round((part / total) * 1000) / 1000 : null;
  }
}
