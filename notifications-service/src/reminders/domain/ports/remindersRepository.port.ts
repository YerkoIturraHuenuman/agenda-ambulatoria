import { ReminderStatus, NewReminder, Reminder } from '../entities/reminder.entity';

export abstract class RemindersRepositoryPort {
  abstract upsertBatch(
    batch: NewReminder[],
    createdAt: Date,
  ): Promise<{ created: number; updated: number; skippedBySent: number }>;

  abstract list(
    filter: { centerId: string; date: string; status?: ReminderStatus; search?: string },
    limit: number,
    offset: number,
  ): Promise<{ items: Array<Reminder & { position: number }>; total: number }>;

  abstract getForUpdate(id: number): Promise<Reminder | null>;
  abstract markSent(id: number, channel: string, reference: string, at: Date, sentBy: string): Promise<Reminder>;
}
