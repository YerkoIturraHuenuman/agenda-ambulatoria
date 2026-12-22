export type ChangeType =
  | 'appointment.status_changed'
  | 'slot.offered'
  | 'offer.responded'
  | 'reminder.sent'
  | 'reminders.generated';

export interface ChangeEvent {
  id: string;
  type: ChangeType;
  centerId: string;
  actor: { id: string; name: string };
  at: string;
  data: Record<string, unknown>;
}
