import type { AppointmentStatus } from '@/utils/statuses';

export const STATUSES_ORDER: AppointmentStatus[] = ['scheduled', 'confirmed', 'arrived', 'attended', 'cancelled', 'no_show'];

export const RECOVERED_ORIGIN = 'recovered_slot';

export const SLOT_NOTE = {
  open: 'Cupo liberado: ofrecer',
  recovered: 'Su cupo ya lo ocupó otra persona',
} as const;

export const SLOTS_ROUTE = '/slots';

export const REMINDERS_ROUTE = '/reminders';

export const SOON_MINUTES = 60;

export const REMIND_FROM_MINUTES = 120;

export const ALL_HOURS = 'all';

export const TIMING_TEXT = {
  remind: 'Riesgo de inasistencia: recuérdale a esta persona. Si cancela ahora, el cupo se puede liberar.',
  soon: 'Está por empezar: su hora llega pronto.',
  overdue: 'Ya pasó su hora y no se ha registrado si llegó.',
} as const;

export const TIMING_COLOR = { remind: 'bg-warn-600', soon: 'bg-brand-600', overdue: 'bg-bad-600' } as const;

export const PAGE_SIZE = 4;

export const LOAD_MARGIN = '600px 0px';

export const EMPTY_DAY = { title: 'No hay citas este día', description: 'Prueba con otra fecha: la agenda de datos cubre del 16 al 18 de diciembre.' };

export const EMPTY_FILTERED = { title: 'Ninguna cita coincide con el filtro', description: 'Quita alguno de los filtros para ver más citas del día.' };

export const ALL_PROFESSIONALS = 'all';
