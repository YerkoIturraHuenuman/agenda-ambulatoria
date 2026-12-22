import { AppointmentStatus } from '../../domain/entities/appointment.entity';

export interface ScheduleAppointmentDto {
  id: string;
  startsAt: string;
  endsAt: string;
  durationMin: number;
  status: AppointmentStatus;
  origin: 'schedule' | 'recovered_slot';
  slotStatus: 'open' | 'recovered' | null;
  slotId: number | null;
  recoveredFrom: string | null;
  consultationType: { code: number; name: string };
  patient: {
    id: string;
    identifierType: number;
    noShowRisk: boolean;
    noShows90d: number;
  };
}

export interface ScheduleRoomDto {
  room: string;
  professional: { id: string; name: string };
  specialty: { code: number; name: string };
  appointments: ScheduleAppointmentDto[];
}

export interface DailyScheduleDto {
  date: string;
  centerId: string;
  referenceDate: string;
  summary: { total: number; byStatus: Record<string, number> };
  rooms: ScheduleRoomDto[];
  nextCursor: string | null;
  professionals: { id: string; name: string }[];
  hours: number[];
}
