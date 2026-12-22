import { http } from '@/services/http-client';
import type { AppointmentStatus } from '@/utils/statuses';
import type { DailySchedule, ScheduleQuery, StatusChange } from '../../_types/schedule.types';

export const getSchedule = (params: ScheduleQuery, signal?: AbortSignal) =>
  http<DailySchedule>('/schedule', {
    query: {
      date: params.date,
      centerId: params.centerId,
      professionalId: params.professionalId,
      status: params.status,
      riskOnly: params.riskOnly || undefined,
      hour: params.hour,
      cursor: params.cursor,
      limit: params.limit,
    },
    signal,
  });

export const changeAppointmentStatus = (appointmentId: string, status: AppointmentStatus, token?: string | null) =>
  http<StatusChange>(`/appointments/${encodeURIComponent(appointmentId)}/status`, { method: 'PATCH', body: { status }, token });
