import { ClockPort } from '@/shared/application/ports/clock.port';
import { Reminder } from '../../../domain/entities/reminder.entity';
import { RemindersRepositoryPort } from '../../../domain/ports/remindersRepository.port';
import { GenerateRemindersUseCase } from '../generateReminders.useCase';
import { ListRemindersUseCase } from '../listReminders.useCase';
import { base } from './sendReminder.useCase.fixtures';

const clock = { now: () => new Date('2026-12-16T12:00:00Z') } as ClockPort;

describe('GenerateRemindersUseCase', () => {
  it('turns the received appointments into reminders and reports the result', async () => {
    const upsertBatch = jest.fn().mockResolvedValue({ created: 1, updated: 0, skippedBySent: 0 });
    const useCase = new GenerateRemindersUseCase({ upsertBatch } as unknown as RemindersRepositoryPort, clock);
    const output = await useCase.execute({
      centerId: 'CEN-01',
      appointments: [
        {
          appointmentId: 'CIT-1',
          patientId: 'PAC-052',
          identifierType: 7,
          startsAt: '2026-12-17T10:00:00',
          professional: 'Dra. X',
          specialty: 'Cardiología',
          room: 'B1',
          noShows90d: 2,
          noShowRisk: true,
        },
      ],
    });
    expect(output).toEqual({ received: 1, created: 1, updated: 0, skippedBySent: 0 });
    expect(upsertBatch.mock.calls[0][0][0]).toMatchObject({ appointmentId: 'CIT-1', centerId: 'CEN-01', appointmentDate: '2026-12-17' });
    expect(upsertBatch.mock.calls[0][1]).toEqual(new Date('2026-12-16T12:00:00Z'));
  });
});

describe('ListRemindersUseCase', () => {
  const item: Reminder & { position: number } = { ...base, position: 1 };

  it('paginates with defaults and explains the priority', async () => {
    const list = jest.fn().mockResolvedValue({ items: [item], total: 1 });
    const useCase = new ListRemindersUseCase({ list } as unknown as RemindersRepositoryPort);
    const page = await useCase.execute({ centerId: 'CEN-01', date: '2026-12-17', status: 'pending', search: 'cardio' });
    expect(list).toHaveBeenCalledWith({ centerId: 'CEN-01', date: '2026-12-17', status: 'pending', search: 'cardio' }, 50, 0);
    expect(page).toMatchObject({ total: 1, page: 1, pageSize: 50 });
    expect(page.items[0]).toMatchObject({ position: 1, appointmentId: 'CIT-1', reason: expect.stringContaining('Riesgo de inasistencia'), sentAt: null });
  });

  it('converts the sent date and respects a given page', async () => {
    const sent = { ...item, status: 'sent' as const, sentAt: new Date('2026-12-16T12:00:00Z') };
    const list = jest.fn().mockResolvedValue({ items: [sent], total: 1 });
    const page = await new ListRemindersUseCase({ list } as unknown as RemindersRepositoryPort).execute({
      centerId: 'CEN-01',
      date: '2026-12-17',
      page: 2,
      pageSize: 10,
    });
    expect(list).toHaveBeenCalledWith(expect.anything(), 10, 10);
    expect(page.items[0].sentAt).toBe('2026-12-16T12:00:00');
  });
});
