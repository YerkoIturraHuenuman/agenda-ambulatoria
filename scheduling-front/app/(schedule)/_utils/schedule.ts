import type { AppointmentStatus } from '@/utils/statuses';
import type { ScheduleAppointment, ScheduleRoom, TimedRoom, AppointmentTiming } from '../_types/schedule.types';
import { REMIND_FROM_MINUTES, REMINDERS_ROUTE, SOON_MINUTES, STATUSES_ORDER } from '../_constants/schedule.constants';

export const normalizeCountByStatus = (
  partial: Partial<Record<AppointmentStatus, number>> | undefined,
): Record<AppointmentStatus, number> => {
  const count = Object.fromEntries(STATUSES_ORDER.map((appointmentStatus) => [appointmentStatus, 0])) as Record<AppointmentStatus, number>;
  for (const appointmentStatus of STATUSES_ORDER) count[appointmentStatus] = partial?.[appointmentStatus] ?? 0;
  return count;
};

export const canRemind = (appointment: ScheduleAppointment): boolean => appointment.patient.noShowRisk && appointment.status === 'scheduled';

export const appointmentTiming = (appointment: ScheduleAppointment, nowMs: number | null): AppointmentTiming => {
  if (nowMs === null || (appointment.status !== 'scheduled' && appointment.status !== 'confirmed')) return null;
  const start = new Date(appointment.startsAt).getTime();
  if (nowMs >= start) return 'overdue';
  const minutes = (start - nowMs) / 60_000;
  if (minutes <= SOON_MINUTES) return 'soon';
  return canRemind(appointment) && minutes <= REMIND_FROM_MINUTES ? 'remind' : null;
};

export const reminderLink = (date: string, patientId: string): string =>
  `${REMINDERS_ROUTE}?${new URLSearchParams({ date, search: patientId, filter: 'all' }).toString()}`;

export function timedRooms(rooms: ScheduleRoom[], nowMs: number | null): TimedRoom[] {
  return rooms.map((room) => ({
    ...room,
    rows: room.appointments.map((appointment) => ({
      appointment,
      timing: appointmentTiming(appointment, nowMs),
      canNoShow: nowMs === null || nowMs >= new Date(appointment.startsAt).getTime(),
      canAttend: nowMs === null || nowMs >= new Date(`${appointment.startsAt.slice(0, 10)}T00:00:00`).getTime(),
    })),
  }));
}
