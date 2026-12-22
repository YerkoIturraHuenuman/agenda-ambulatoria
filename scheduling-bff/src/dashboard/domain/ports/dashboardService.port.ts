import { Json } from '@/shared/application/dto/json';

export interface Period {
  centerId: string;
  from: string;
  to: string;
}

export abstract class DashboardServicePort {
  abstract summary(query: Period): Promise<Json>;
  abstract lostAppointments(query: Period & { reason: string; search?: string; page?: number; pageSize?: number }): Promise<Json>;
  abstract offersHistory(query: Period & { response?: string; search?: string; page?: number; pageSize?: number }): Promise<Json>;
}
