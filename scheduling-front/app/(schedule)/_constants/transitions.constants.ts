import type { AppointmentStatus } from '@/utils/statuses';
import type { AppointmentAction } from '../_utils/transitions';

export const NEXT: Record<AppointmentStatus, AppointmentStatus[]> = {
  scheduled: ['confirmed', 'cancelled', 'no_show'],
  confirmed: ['arrived', 'cancelled', 'no_show'],
  arrived: ['attended'],
  attended: [],
  cancelled: [],
  no_show: [],
};

export const ACTIONS: Record<AppointmentStatus, Omit<AppointmentAction, 'status'>> = {
  scheduled: { label: 'Volver a agendada', irreversible: false, danger: false },
  confirmed: { label: 'Marcar como confirmada', irreversible: false, danger: false },
  arrived: { label: 'Registrar llegada', irreversible: false, danger: false },
  attended: { label: 'Marcar como atendida', irreversible: false, danger: false },
  no_show: { label: 'Registrar que no asistió', irreversible: true, danger: true },
  cancelled: { label: 'Cancelar la cita', irreversible: true, danger: true },
};
