import { SlotsServicePort } from '../../../domain/ports/slotsService.port';
import { GetCandidatesUseCase } from '../getCandidates.useCase';
import { ListSlotsUseCase } from '../listSlots.useCase';
import { ManageOffersUseCase } from '../manageOffers.useCase';

describe('slots use cases', () => {
  const slots = {
    list: jest.fn().mockResolvedValue({ items: [{ id: 1 }], total: 1 }),
    candidates: jest.fn().mockResolvedValue({ candidates: [] }),
    offer: jest.fn().mockResolvedValue({ id: 7 }),
    offersHistory: jest.fn().mockResolvedValue([{ id: 7 }]),
    recordResponse: jest.fn().mockResolvedValue({ id: 7 }),
  } as unknown as SlotsServicePort;

  it('lists the slots and their candidates', async () => {
    expect(await new ListSlotsUseCase(slots).execute({ centerId: 'CEN-01', status: 'open' } as any)).toEqual({ items: [{ id: 1 }], total: 1 });
    expect(await new GetCandidatesUseCase(slots).execute(2, 5)).toEqual({ candidates: [] });
    expect(slots.candidates).toHaveBeenCalledWith(2, 5);
  });

  it('offers, records the response and reads the history', async () => {
    const useCase = new ManageOffersUseCase(slots);
    expect(await useCase.offer(2)).toEqual({ id: 7 });
    expect(await useCase.recordResponse(7, { response: 'accepted' } as any)).toEqual({ id: 7 });
    expect(slots.recordResponse).toHaveBeenCalledWith(7, { response: 'accepted' });
    expect(await useCase.history(2)).toEqual([{ id: 7 }]);
  });
});
