import { WaitlistRepositoryPort } from '../../../domain/ports/waitlistRepository.port';
import { ListWaitlistUseCase } from '../listWaitlist.useCase';
import { WithdrawFromWaitlistUseCase } from '../withdrawWaitlist.useCase';

describe('waitlist use cases', () => {
  it('lists with default pagination and with a given page', async () => {
    const list = jest.fn().mockResolvedValue({ items: [{ patientId: 'PAC-022' }], total: 40 });
    const useCase = new ListWaitlistUseCase({ list } as unknown as WaitlistRepositoryPort);
    expect(await useCase.execute({ centerId: 'CEN-01', specialtyCode: 3 })).toEqual({ items: [{ patientId: 'PAC-022' }], total: 40, page: 1, pageSize: 25 });
    expect(list).toHaveBeenCalledWith({ centerId: 'CEN-01', specialtyCode: 3 }, 25, 0);
    await useCase.execute({ centerId: 'CEN-01', specialtyCode: 3, page: 3, pageSize: 10 });
    expect(list).toHaveBeenLastCalledWith({ centerId: 'CEN-01', specialtyCode: 3 }, 10, 20);
  });

  it('withdraws a patient who got the slot', async () => {
    const markAssigned = jest.fn().mockResolvedValue(undefined);
    await new WithdrawFromWaitlistUseCase({ markAssigned } as unknown as WaitlistRepositoryPort).execute({
      patientId: 'PAC-014',
      centerId: 'CEN-01',
      specialtyCode: 3,
    });
    expect(markAssigned).toHaveBeenCalledWith('PAC-014', 'CEN-01', 3);
  });
});
