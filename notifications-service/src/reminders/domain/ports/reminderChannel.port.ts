import { Reminder } from '../entities/reminder.entity';

export abstract class ReminderChannelPort {
  abstract send(reminder: Reminder): Promise<{ channel: string; reference: string }>;
}
