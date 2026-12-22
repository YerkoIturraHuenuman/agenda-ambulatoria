import { LostAppointment, LostReason, OfferHistory, DashboardSummary } from '../entities/dashboardSummary.entity';

export interface DashboardFilter {
  centerId: string;
  from: string;
  to: string;
}

export abstract class DashboardQueryPort {
  abstract summary(filter: DashboardFilter, now: Date): Promise<DashboardSummary>;
  abstract lostAppointments(
    filter: DashboardFilter & { search?: string },
    reason: LostReason,
    limit: number,
    offset: number,
    now: Date,
  ): Promise<{ items: LostAppointment[]; total: number }>;
  abstract offersHistory(
    filter: DashboardFilter & { response?: string; search?: string },
    limit: number,
    offset: number,
  ): Promise<{ items: OfferHistory[]; total: number }>;
}
