import { AppointmentStatus } from '../entities/appointment.entity';
import { DailyAppointment } from '../entities/dailyAppointment.entity';

export interface SchedulePageCriteria {
  centerId: string;
  date: string;
  professionalId?: string;
  status?: AppointmentStatus;
  hour?: number;
  patientIds?: string[];
  offset: number;
  limit: number;
}

export interface SchedulePageResult {
  appointments: DailyAppointment[];
  nextOffset: number | null;
  summary: { total: number; byStatus: Record<string, number> };
  professionals: { id: string; name: string }[];
  hours: number[];
}

export abstract class ScheduleQueryPort {
  abstract dayAppointments(centerId: string, date: string, professionalId?: string): Promise<DailyAppointment[]>;
  abstract dayPatientIds(centerId: string, date: string): Promise<string[]>;
  abstract schedulePage(criteria: SchedulePageCriteria): Promise<SchedulePageResult>;
}
