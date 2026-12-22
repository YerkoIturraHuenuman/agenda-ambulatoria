import { http } from '@/services/http-client';
import type { RemindersPage, GenerationResult, DeliveryFilter, SentReminder } from '../../_types/reminders.types';

export const listReminders = (query: { centerId: string; date: string; status: DeliveryFilter; search?: string; page: number; pageSize: number }, signal?: AbortSignal) =>
  http<RemindersPage>('/reminders', { query: { ...query, status: query.status === 'all' ? undefined : query.status }, signal });

export const generateReminders = (centerId: string, date: string, token?: string | null) =>
  http<GenerationResult>('/reminders/generate', { method: 'POST', body: { centerId, date }, token });

export const sendReminder = (id: number, token?: string | null) => http<SentReminder>(`/reminders/${id}/send`, { method: 'POST', token });
