import { ClockPort } from '@/shared/application/ports/clock.port';
import { InvalidPeriodError } from '../../../domain/errors/invalidPeriod.error';
import { DashboardQueryPort } from '../../../domain/ports/dashboardQuery.port';
import { GetDashboardSummaryUseCase } from '../getDashboardSummary.useCase';
import { ListLostAppointmentsUseCase } from '../listLostAppointments.useCase';
import { ListOffersHistoryUseCase } from '../listOffersHistory.useCase';

const clock = { now: () => new Date('2026-12-16T12:00:00Z') } as ClockPort;
const period = { centerId: 'CEN-01', from: '2026-12-16', to: '2026-12-18' };

describe('dashboard use cases', () => {
  it('adds the reference date and the period to the summary', async () => {
    const summary = jest.fn().mockResolvedValue({ slots: { released: 2 } });
    const summaryDto = await new GetDashboardSummaryUseCase({ summary } as unknown as DashboardQueryPort, clock).execute(period);
    expect(summary).toHaveBeenCalledWith(period, new Date('2026-12-16T12:00:00Z'));
    expect(summaryDto).toMatchObject({ centerId: 'CEN-01', period: { from: '2026-12-16', to: '2026-12-18' }, referenceDate: '2026-12-16T12:00:00', slots: { released: 2 } });
  });

  it('rejects a period that ends before it starts', async () => {
    const useCase = new GetDashboardSummaryUseCase({ summary: jest.fn() } as unknown as DashboardQueryPort, clock);
    await expect(useCase.execute({ ...period, from: '2026-12-18', to: '2026-12-16' })).rejects.toBeInstanceOf(InvalidPeriodError);
  });

  it('paginates the offer history with defaults and converts dates', async () => {
    const offersHistory = jest.fn().mockResolvedValue({
      total: 1,
      items: [
        {
          id: 1,
          offeredAt: new Date('2026-12-16T12:00:00Z'),
          answeredAt: null,
          slot: { startsAt: new Date('2026-12-16T15:00:00Z'), room: 'B1', professional: 'Dra.', specialty: 'Cardiología' },
        },
      ],
    });
    const useCase = new ListOffersHistoryUseCase({ offersHistory } as unknown as DashboardQueryPort);
    const page = await useCase.execute({ ...period, search: 'pac', response: 'accepted', page: 2, pageSize: 5 });
    expect(offersHistory).toHaveBeenCalledWith({ ...period, response: 'accepted', search: 'pac' }, 5, 5);
    expect(page.items[0]).toMatchObject({ offeredAt: '2026-12-16T12:00:00', answeredAt: null, slot: { startsAt: '2026-12-16T15:00:00' } });

    await useCase.execute(period);
    expect(offersHistory).toHaveBeenLastCalledWith({ ...period, response: undefined, search: undefined }, 20, 0);
  });

  it('paginates the lost appointments of one reason', async () => {
    const lostAppointments = jest.fn().mockResolvedValue({
      total: 1,
      items: [{ id: 'CIT-1', startsAt: new Date('2026-12-16T09:00:00Z'), patientId: 'PAC-1' }],
    });
    const useCase = new ListLostAppointmentsUseCase({ lostAppointments } as unknown as DashboardQueryPort, clock);
    const page = await useCase.execute({ ...period, reason: 'no_show', page: 3, pageSize: 10 });
    expect(lostAppointments).toHaveBeenCalledWith({ ...period, search: undefined }, 'no_show', 10, 20, clock.now());
    expect(page).toMatchObject({ total: 1, page: 3, pageSize: 10 });
    expect(page.items[0].startsAt).toBe('2026-12-16T09:00:00');

    await useCase.execute({ ...period, reason: 'no_show' });
    expect(lostAppointments).toHaveBeenLastCalledWith({ ...period, search: undefined }, 'no_show', 15, 0, clock.now());
  });
});
