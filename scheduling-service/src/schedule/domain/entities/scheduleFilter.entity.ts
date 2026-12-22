import { AppointmentStatus } from './appointment.entity';

export interface ScheduleFilter {
  date: string;
  centerId: string;
  professionalId?: string;
  status?: AppointmentStatus;
  riskOnly?: boolean;
  hour?: number;
  offset: number;
  limit: number;
}
