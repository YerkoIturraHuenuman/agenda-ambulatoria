import { LostReason } from './dashboardSummary.entity';

export interface DashboardPeriod {
  centerId: string;
  from: string;
  to: string;
}

export interface LostAppointmentsFilter extends DashboardPeriod {
  reason: LostReason;
  search?: string;
  page: number;
  pageSize: number;
}

export interface OffersHistoryFilter extends DashboardPeriod {
  response?: string;
  search?: string;
  page: number;
  pageSize: number;
}
