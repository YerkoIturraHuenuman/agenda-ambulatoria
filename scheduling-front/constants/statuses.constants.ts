import type { AppointmentStatus, Tone } from '../utils/statuses';

export const STATUS_LABEL: Record<AppointmentStatus, string> = {
  scheduled: 'Agendada',
  confirmed: 'Confirmada',
  arrived: 'Llegó',
  attended: 'Atendida',
  cancelled: 'Cancelada',
  no_show: 'No asistió',
};

export const STATUS_TONE: Record<AppointmentStatus, Tone> = {
  scheduled: 'neutral',
  confirmed: 'info',
  arrived: 'brand',
  attended: 'ok',
  cancelled: 'bad',
  no_show: 'warn',
};
