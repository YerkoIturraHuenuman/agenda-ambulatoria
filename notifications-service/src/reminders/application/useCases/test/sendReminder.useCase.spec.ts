import { Reminder } from '../../../domain/entities/reminder.entity';
import { ReminderNotFoundError, ReminderAlreadySentError } from '../../../domain/errors/reminderErrors';
import { RemindersRepositoryPort } from '../../../domain/ports/remindersRepository.port';
import { SendReminderUseCase } from '../sendReminder.useCase';
import { base, channel, unitOfWork, clock } from './sendReminder.useCase.fixtures';

class RepoFake extends RemindersRepositoryPort {
  constructor(public current: Reminder | null) { super(); }
  async upsertBatch() { return { created: 0, updated: 0, skippedBySent: 0 }; }
  async list() { return { items: [], total: 0 }; }
  async getForUpdate() { return this.current; }
  async markSent(_reminderId: number, channel: string, reference: string, at: Date, userId: string) {
    this.current = { ...this.current!, status: 'sent', channel, deliveryReference: reference, sentAt: at, sentBy: userId };
    return this.current;
  }
}

describe('SendReminderUseCase', () => {
  it('marks the reminder as sent with channel, reference and who sent it', async () => {
    const useCase = new SendReminderUseCase(new RepoFake({ ...base }), channel, unitOfWork, clock);
    expect(await useCase.execute(1, 'USR-01')).toMatchObject({
      status: 'sent', channel: 'simulated', reference: 'SIM-CIT-1', sentBy: 'USR-01', sentAt: '2026-12-16T12:00:00',
    });
  });

  it('does not send the same reminder twice', async () => {
    const send = jest.fn(channel.send);
    const useCase = new SendReminderUseCase(new RepoFake({ ...base, status: 'sent' }), { send }, unitOfWork, clock);
    await expect(useCase.execute(1, 'USR-01')).rejects.toBeInstanceOf(ReminderAlreadySentError);
    expect(send).not.toHaveBeenCalled();
  });

  it('non-existent reminder', async () => {
    const useCase = new SendReminderUseCase(new RepoFake(null), channel, unitOfWork, clock);
    await expect(useCase.execute(9, 'USR-01')).rejects.toBeInstanceOf(ReminderNotFoundError);
  });
});
