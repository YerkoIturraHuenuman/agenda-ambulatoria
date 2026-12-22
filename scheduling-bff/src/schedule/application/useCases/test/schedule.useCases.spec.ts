import { SchedulingServicePort } from '../../../domain/ports/schedulingService.port';
import { ChangeAppointmentStatusUseCase } from '../changeAppointmentStatus.useCase';
import { GetScheduleUseCase } from '../getSchedule.useCase';

const query = { date: '2026-12-16', centerId: 'CEN-01' };

describe('GetScheduleUseCase', () => {
  it('adds the open slots total to the day schedule', async () => {
    const schedule = {
      dailySchedule: jest.fn().mockResolvedValue({ appointments: [] }),
      openSlots: jest.fn().mockResolvedValue({ items: [{ id: 1 }], total: 5, page: 1, pageSize: 3 }),
    } as unknown as SchedulingServicePort;
    expect(await new GetScheduleUseCase(schedule).execute(query)).toEqual({ appointments: [], openSlots: { total: 5 }, warnings: [] });
  });

  it('still answers when the slots fail, with a warning', async () => {
    const schedule = {
      dailySchedule: jest.fn().mockResolvedValue({ appointments: [] }),
      openSlots: jest.fn().mockRejectedValue(new Error('caído')),
    } as unknown as SchedulingServicePort;
    const output = await new GetScheduleUseCase(schedule).execute(query);
    expect(output.openSlots).toBeNull();
    expect(output.warnings).toHaveLength(1);
  });

  it('fails when the day schedule fails', async () => {
    const schedule = {
      dailySchedule: jest.fn().mockRejectedValue(new Error('caído')),
      openSlots: jest.fn().mockResolvedValue({ items: [], total: 0 }),
    } as unknown as SchedulingServicePort;
    await expect(new GetScheduleUseCase(schedule).execute(query)).rejects.toThrow('caído');
  });
});

describe('ChangeAppointmentStatusUseCase', () => {
  it('forwards only the new status', async () => {
    const changeStatus = jest.fn().mockResolvedValue({ id: 'CIT-1' });
    const output = await new ChangeAppointmentStatusUseCase({ changeStatus } as unknown as SchedulingServicePort).execute('CIT-1', { status: 'cancelled' } as any);
    expect(changeStatus).toHaveBeenCalledWith('CIT-1', { status: 'cancelled' });
    expect(output).toEqual({ id: 'CIT-1' });
  });
});
