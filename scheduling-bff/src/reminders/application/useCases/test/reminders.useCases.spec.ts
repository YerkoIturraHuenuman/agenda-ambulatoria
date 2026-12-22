import { AppointmentsToRemindPort } from '../../../domain/ports/appointmentsToRemind.port';
import { NotificationsServicePort } from '../../../domain/ports/notificationsService.port';
import { BATCH_SIZE } from '../../constants/generateReminders.useCase.constants';
import { GenerateRemindersUseCase } from '../generateReminders.useCase';
import { ManageRemindersUseCase } from '../manageReminders.useCase';

describe('GenerateRemindersUseCase', () => {
  it('sends the candidates in batches and adds up the results', async () => {
    const candidates = Array.from({ length: BATCH_SIZE + 1 }, (unused, index) => ({ appointmentId: `CIT-${index}` }));
    const origin = { candidates: jest.fn().mockResolvedValue(candidates) } as unknown as AppointmentsToRemindPort;
    const generate = jest.fn().mockResolvedValueOnce({ created: 400, updated: 100 }).mockResolvedValueOnce({ skippedBySent: 1 });
    const output = await new GenerateRemindersUseCase(origin, { generate } as unknown as NotificationsServicePort).execute({ centerId: 'CEN-01', date: '2026-12-17' });
    expect(generate).toHaveBeenCalledTimes(2);
    expect(generate.mock.calls[1][1]).toHaveLength(1);
    expect(output).toEqual({ centerId: 'CEN-01', date: '2026-12-17', candidates: BATCH_SIZE + 1, created: 400, updated: 100, skippedBySent: 1 });
  });

  it('does not call the notifications service without candidates', async () => {
    const origin = { candidates: jest.fn().mockResolvedValue([]) } as unknown as AppointmentsToRemindPort;
    const generate = jest.fn();
    const output = await new GenerateRemindersUseCase(origin, { generate } as unknown as NotificationsServicePort).execute({ centerId: 'CEN-01', date: '2026-12-17' });
    expect(generate).not.toHaveBeenCalled();
    expect(output).toMatchObject({ candidates: 0, created: 0 });
  });
});

describe('ManageRemindersUseCase', () => {
  it('lists and sends through the notifications service', async () => {
    const notifications = { list: jest.fn().mockResolvedValue({ items: [] }), send: jest.fn().mockResolvedValue({ id: 4 }) } as unknown as NotificationsServicePort;
    const useCase = new ManageRemindersUseCase(notifications);
    expect(await useCase.list({ centerId: 'CEN-01', date: '2026-12-17', search: 'x' })).toEqual({ items: [] });
    expect(await useCase.send(4)).toEqual({ id: 4 });
  });
});
