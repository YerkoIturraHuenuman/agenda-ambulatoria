import { AppointmentStatus } from './appointment.entity';

export interface DailyAppointment {
  id: string;
  professionalId: string;
  professionalName: string;
  room: string;
  specialtyCode: number;
  specialtyName: string;
  consultationTypeCode: number;
  consultationTypeName: string;
  patientId: string;
  identifierType: number;
  startsAt: Date;
  endsAt: Date;
  durationMin: number;
  status: AppointmentStatus;
  origin: 'schedule' | 'recovered_slot';
  slotStatus: 'open' | 'recovered' | null;
  slotId: number | null;
  recoveredFrom: string | null;
}
