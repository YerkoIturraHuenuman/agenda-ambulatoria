import { ReminderStatus } from './reminder.entity';

export interface RemindersFilter {
  centerId: string;
  date: string;
  status?: ReminderStatus;
  search?: string;
  page: number;
  pageSize: number;
}
