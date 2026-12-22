import { CatalogsServicePort } from '../../../domain/ports/catalogsService.port';
import { GetAppContextUseCase } from '../getContext.useCase';

describe('GetAppContextUseCase', () => {
  it('gathers users, centers, specialties and the clock in one answer', async () => {
    const catalogs = {
      users: jest.fn().mockResolvedValue([{ id: 'USR-01' }]),
      centers: jest.fn().mockResolvedValue([{ id: 'CEN-01' }]),
      specialties: jest.fn().mockResolvedValue([{ code: 3 }]),
      now: jest.fn().mockResolvedValue({ now: '2026-12-16T12:00:00', date: '2026-12-16' }),
    } as unknown as CatalogsServicePort;
    expect(await new GetAppContextUseCase(catalogs).execute()).toEqual({
      users: [{ id: 'USR-01' }],
      centers: [{ id: 'CEN-01' }],
      specialties: [{ code: 3 }],
      now: { now: '2026-12-16T12:00:00', date: '2026-12-16' },
    });
  });
});
