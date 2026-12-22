import { http } from '@/services/http-client';
import type { DashboardSummary, OffersPage, Period, LostAppointmentsPage } from '../../_types/dashboard.types';

export const listLostAppointments = (query: Period & { reason: string; search?: string; page: number; pageSize: number }, signal?: AbortSignal) =>
  http<LostAppointmentsPage>('/dashboard/lost', { query: { ...query }, signal });

export const getSummary = (query: Period, signal?: AbortSignal) =>
  http<DashboardSummary>('/dashboard/summary', { query: { ...query }, signal });

export const listPeriodOffers = (query: Period & { response?: string; search?: string; page: number; pageSize: number }, signal?: AbortSignal) =>
  http<OffersPage>('/dashboard/offers', { query: { ...query }, signal });
