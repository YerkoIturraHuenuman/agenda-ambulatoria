import type { Tone } from '@/utils/statuses';
import type { SlotSituation } from '../_utils/slots';

export const SITUATION_LABEL: Record<SlotSituation, string> = {
  offerable: 'Disponible',
  in_progress: 'En curso',
  recovered: 'Recuperado',
  expired: 'Vencido',
};

export const SITUATION_TONE: Record<SlotSituation, Tone> = { offerable: 'brand', in_progress: 'info', recovered: 'ok', expired: 'neutral' };

export const SLOT_UNAVAILABLE_STATUS = 409;

export const SLOT_UNAVAILABLE_MESSAGE = 'Este cupo ya no se puede ofrecer: su hora ya pasó o alguien más lo ocupó.';

export const PRIORITY_TONE: Record<string, Tone> = { High: 'brand', Medium: 'info', Low: 'neutral' };

export const PRIORITY_LABEL: Record<string, string> = { High: 'Alta', Medium: 'Media', Low: 'Baja' };

export const SLOTS_PAGE_SIZE = 12;

export const ALL_PROFESSIONALS = 'all';

export const ALL_HOURS = 'all';

export const ORDER_OPTIONS = [
  { value: 'asc', label: 'Día más cercano primero' },
  { value: 'desc', label: 'Día más lejano primero' },
];

export const HOUR_OPTIONS = [
  { value: ALL_HOURS, label: 'Todas las horas' },
  ...Array.from({ length: 24 }, (unused, hourOfDay) => ({ value: String(hourOfDay), label: `${String(hourOfDay).padStart(2, '0')}:00` })),
];
