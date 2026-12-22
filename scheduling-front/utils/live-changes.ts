import type { NotificationAction } from './notifications';
import { time } from './dates';

export type ChangeType = 'appointment.status_changed' | 'slot.offered' | 'offer.responded' | 'reminder.sent' | 'reminders.generated';

export interface ChangeEvent {
  id: string;
  type: ChangeType;
  centerId: string;
  actor: { id: string; name: string };
  at: string;
  data: Record<string, unknown>;
}

export interface ChangeNotice {
  title: string;
  description: string;
  action: NotificationAction;
}

export function describeChange(event: ChangeEvent): ChangeNotice | null {
  const change = event.data;
  if (event.type !== 'appointment.status_changed' || !change.slotReleased || typeof change.releasedSlotId !== 'number') return null;
  const at = typeof change.releasedSlotStartsAt === 'string' ? ` de las ${time(change.releasedSlotStartsAt)}` : '';
  return {
    title: `Se liberó el cupo${at}.`,
    description: 'Ya puedes ofrecérselo a la lista de espera.',
    action: { label: 'Ofrecer cupo', href: `/slots?slot=${change.releasedSlotId}` },
  };
}
