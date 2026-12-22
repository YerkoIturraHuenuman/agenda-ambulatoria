import { SessionClaims } from '@/shared/application/dto/sessionClaims';
import { ManagerOnlyAccessError } from '../../../domain/errors/dashboardErrors';
import { DashboardServicePort } from '../../../domain/ports/dashboardService.port';
import { QueryDashboardUseCase } from '../queryDashboard.useCase';

const manager: SessionClaims = { sub: 'USR-03', name: 'Patricia', role: 'manager', centerId: 'CEN-01' };
const secretary: SessionClaims = { ...manager, sub: 'USR-01', role: 'secretary' };
const period = { centerId: 'CEN-01', from: '2026-12-16', to: '2026-12-18' };

describe('QueryDashboardUseCase', () => {
  const service = {
    summary: jest.fn().mockResolvedValue({ s: 1 }),
    lostAppointments: jest.fn().mockResolvedValue({ l: 1 }),
    offersHistory: jest.fn().mockResolvedValue({ h: 1 }),
  } as unknown as DashboardServicePort;
  const useCase = new QueryDashboardUseCase(service);

  it('serves the three queries to the manager', async () => {
    expect(await useCase.summary(manager, period)).toEqual({ s: 1 });
    expect(await useCase.lost(manager, { ...period, reason: 'no_show' })).toEqual({ l: 1 });
    expect(await useCase.history(manager, period)).toEqual({ h: 1 });
  });

  it('refuses everyone else', () => {
    expect(() => useCase.summary(secretary, period)).toThrow(ManagerOnlyAccessError);
    expect(() => useCase.lost(secretary, { ...period, reason: 'no_show' })).toThrow(ManagerOnlyAccessError);
    expect(() => useCase.history(secretary, period)).toThrow(ManagerOnlyAccessError);
  });
});
