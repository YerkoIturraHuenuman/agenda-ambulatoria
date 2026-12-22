import type { ChangeType } from '../utils/live-changes';

export const EVENTS_PATH = '/events';

export const CHANGE_EVENT_NAME = 'change';

export const RECONNECT_DELAYS_MS = [1_000, 2_000, 5_000, 10_000, 30_000];

export const INVALIDATIONS: Record<ChangeType, string[][]> = {
  'appointment.status_changed': [['schedule'], ['slots'], ['dashboard'], ['reminders'], ['reminder-queue']],
  'slot.offered': [['slots'], ['dashboard']],
  'offer.responded': [['slots'], ['schedule'], ['dashboard']],
  'reminder.sent': [['reminders'], ['reminder-queue']],
  'reminders.generated': [['reminders'], ['reminder-queue']],
};

export const ALL_LIVE_KEYS: string[][] = [['schedule'], ['slots'], ['dashboard'], ['reminders'], ['reminder-queue']];
