import { ClockPort } from '@/shared/application/ports/clock.port';
import { CatalogsRepositoryPort } from '../../../domain/ports/catalogsRepository.port';
import { GetNowUseCase } from '../getNow.useCase';
import { ListCentersUseCase } from '../listCenters.useCase';
import { ListSpecialtiesUseCase } from '../listSpecialties.useCase';

describe('catalog use cases', () => {
  const catalogs = {
    listCenters: jest.fn().mockResolvedValue([{ id: 'CEN-01', name: 'Aurora' }]),
    listSpecialties: jest.fn().mockResolvedValue([{ code: 3, name: 'Cardiología' }]),
  } as unknown as CatalogsRepositoryPort;

  it('returns the reference clock as local text', () => {
    const clock = { now: () => new Date('2026-12-16T12:00:00Z') } as ClockPort;
    expect(new GetNowUseCase(clock).execute()).toEqual({ now: '2026-12-16T12:00:00', date: '2026-12-16' });
  });

  it('lists centers and specialties from the repository', async () => {
    expect(await new ListCentersUseCase(catalogs).execute()).toEqual([{ id: 'CEN-01', name: 'Aurora' }]);
    expect(await new ListSpecialtiesUseCase(catalogs).execute()).toEqual([{ code: 3, name: 'Cardiología' }]);
  });
});
