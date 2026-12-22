import type { AppointmentStatus } from '@/utils/statuses';

export interface SchedulePatient {
  id: string;
  identifierType: number;
  noShowRisk: boolean;
  noShows90d: number;
}

export interface ScheduleAppointment {
  id: string;
  startsAt: string;
  endsAt: string;
  durationMin: number;
  status: AppointmentStatus;
  origin: string;
  slotStatus: 'open' | 'recovered' | null;
  slotId: number | null;
  recoveredFrom: string | null;
  consultationType: { code: number; name: string };
  patient: SchedulePatient;
}

export interface ScheduleRoom {
  room: string;
  professional: { id: string; name: string };
  specialty: { code: number; name: string };
  appointments: ScheduleAppointment[];
}

export interface ScheduleProfessional {
  id: string;
  name: string;
}

export interface DailySchedule {
  date: string;
  centerId: string;
  summary: { total: number; byStatus: Partial<Record<AppointmentStatus, number>> };
  rooms: ScheduleRoom[];
  openSlots: { total: number } | null;
  warnings: string[];
  nextCursor?: string | null;
  professionals: ScheduleProfessional[];
  hours: number[];
}

export interface ScheduleQuery {
  date: string;
  centerId: string;
  professionalId?: string;
  status?: AppointmentStatus;
  riskOnly?: boolean;
  hour?: string;
  cursor?: string;
  limit?: number;
}

export interface StatusChange {
  appointment: { id: string; previousStatus: AppointmentStatus; status: AppointmentStatus; startsAt: string };
  releasedSlot: { id: number; appointmentId: string; centerId: string; specialtyCode: number; startsAt: string; endsAt: string; status: string } | null;
}

export interface TimedRoom extends ScheduleRoom {
  rows: { appointment: ScheduleAppointment; timing: AppointmentTiming; canNoShow: boolean; canAttend: boolean }[];
}

export type AppointmentTiming = 'remind' | 'soon' | 'overdue' | null;
