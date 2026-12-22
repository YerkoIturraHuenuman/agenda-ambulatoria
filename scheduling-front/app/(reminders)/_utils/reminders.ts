import type { DeliveryFilter } from '../_types/reminders.types';
import { PAGE_SIZE } from '../_constants/reminders.constants';

export const validDate = (value: string | null): string | null => (value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null);

export const validFilter = (value: string | null): DeliveryFilter =>
  value === 'sent' || value === 'all' ? value : 'pending';

export const totalPages = (total: number): number => Math.max(1, Math.ceil(total / PAGE_SIZE));
