import type { AppointmentStatus } from '@/utils/statuses';
import { NEXT, ACTIONS } from '../_constants/transitions.constants';

export interface AppointmentAction {
  status: AppointmentStatus;
  label: string;
  irreversible: boolean;
  danger: boolean;
}

export const actions = (status: AppointmentStatus, canNoShow = true, canAttend = true): AppointmentAction[] =>
  NEXT[status]
    .filter((nextStatus) => nextStatus !== 'no_show' || canNoShow)
    .filter((nextStatus) => (nextStatus !== 'arrived' && nextStatus !== 'attended') || canAttend)
    .map((nextStatus) => ({ status: nextStatus, ...ACTIONS[nextStatus] }));
