import type { InfiniteData } from '@tanstack/react-query';
import type { AppointmentStatus } from '@/utils/statuses';
import type { DailySchedule } from '../_types/schedule.types';

export type SchedulePages = InfiniteData<DailySchedule, string | undefined>;

export function applyStatusToSchedulePages(
  data: SchedulePages | undefined,
  appointmentId: string,
  nextStatus: AppointmentStatus,
  statusFilter: AppointmentStatus | null,
): SchedulePages | undefined {
  if (!data || !Array.isArray(data.pages)) return data;

  let previousStatus: AppointmentStatus | null = null;
  for (const page of data.pages) {
    for (const room of page.rooms) {
      const found = room.appointments.find((appointment) => appointment.id === appointmentId);
      if (found) {
        previousStatus = found.status;
        break;
      }
    }
    if (previousStatus) break;
  }
  if (!previousStatus) return data;

  const pages = data.pages.map((page) => {
    const rooms = page.rooms
      .map((room) => {
        let changed = false;
        const appointments = room.appointments.flatMap((appointment) => {
          if (appointment.id !== appointmentId) return [appointment];
          changed = true;
          if (statusFilter && statusFilter !== nextStatus) return [];
          return [{ ...appointment, status: nextStatus }];
        });
        return changed ? { ...room, appointments } : room;
      })
      .filter((room) => room.appointments.length > 0);

    const byStatus = { ...page.summary.byStatus };
    byStatus[previousStatus!] = Math.max(0, (byStatus[previousStatus!] ?? 0) - 1);
    byStatus[nextStatus] = (byStatus[nextStatus] ?? 0) + 1;
    return { ...page, rooms, summary: { ...page.summary, byStatus } };
  });

  return { ...data, pages };
}
