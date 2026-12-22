import { ClockPort } from '@/shared/application/ports/clock.port';
import { UnitOfWorkPort } from '@/shared/application/ports/unitOfWork.port';
import { OfferSlot } from '../../../domain/entities/offerSlot.entity';
import { Offer } from '../../../domain/entities/offer.entity';
import { NoCandidatesError, PendingOfferError } from '../../../domain/errors/offerErrors';
import { SlotNotAvailableError } from '../../../domain/errors/slotNotAvailable.error';
import { SlotNotFoundError } from '../../../domain/errors/slotNotFound.error';
import { CandidatesPort } from '../../../domain/ports/candidates.port';
import { OffersRepositoryPort } from '../../../domain/ports/offersRepository.port';
import { ReadSlotsPort } from '../../../domain/ports/readSlots.port';
import { GetSlotCandidatesUseCase } from '../getSlotCandidates.useCase';
import { ListSlotOffersUseCase } from '../listSlotOffers.useCase';
import { ListSlotsUseCase } from '../listSlots.useCase';
import { OfferSlotUseCase } from '../offerSlot.useCase';

const now = new Date('2026-12-16T12:00:00Z');
const clock = { now: () => now } as ClockPort;
const unitOfWork = { run: (work: () => Promise<unknown>) => work() } as UnitOfWorkPort;

const slot = (over: Partial<OfferSlot> = {}): OfferSlot => ({
  id: 2,
  appointmentId: 'CIT-0051',
  centerId: 'CEN-01',
  professionalId: 'PROF-01',
  professionalName: 'Dra. Isabel Fuentes',
  room: 'B1',
  specialtyCode: 3,
  specialtyName: 'Cardiología',
  startsAt: new Date('2026-12-16T15:00:00Z'),
  endsAt: new Date('2026-12-16T15:30:00Z'),
  status: 'open',
  releasedAt: new Date('2026-12-16T12:00:00Z'),
  offersTotal: 0,
  pendingOffer: null,
  ...over,
});

const offer: Offer = {
  id: 1,
  slotId: 2,
  patientId: 'PAC-022',
  identifierType: 7,
  waitlistId: 9,
  order: 1,
  reason: 'primera',
  response: 'pending',
  offeredAt: now,
  offeredBy: 'USR-01',
  answeredAt: null,
  answeredBy: null,
};

describe('GetSlotCandidatesUseCase', () => {
  const candidates = { find: jest.fn().mockResolvedValue({ candidates: [], totalEligible: 0, skipped: [] }) } as unknown as CandidatesPort;

  const offers = { patientsAlreadyOffered: jest.fn().mockResolvedValue(['PAC-022']) } as unknown as OffersRepositoryPort;

  it('returns the slot with its candidates', async () => {
    const slots = { get: jest.fn().mockResolvedValue(slot()) } as unknown as ReadSlotsPort;
    const output = await new GetSlotCandidatesUseCase(slots, candidates, offers, clock).execute(2, 10);
    expect(output.slot).toMatchObject({ id: 2, active: true });
    expect(candidates.find).toHaveBeenCalledWith(expect.objectContaining({ id: 2 }), { excludePatientIds: ['PAC-022'], limit: 10 });
  });

  it('fails when the slot does not exist', async () => {
    const slots = { get: jest.fn().mockResolvedValue(null) } as unknown as ReadSlotsPort;
    await expect(new GetSlotCandidatesUseCase(slots, candidates, offers, clock).execute(9)).rejects.toBeInstanceOf(SlotNotFoundError);
  });

  it('fails when the slot expired or was recovered', async () => {
    const expired = { get: jest.fn().mockResolvedValue(slot({ startsAt: new Date('2026-12-16T11:00:00Z') })) } as unknown as ReadSlotsPort;
    const recovered = { get: jest.fn().mockResolvedValue(slot({ status: 'recovered' })) } as unknown as ReadSlotsPort;
    await expect(new GetSlotCandidatesUseCase(expired, candidates, offers, clock).execute(2)).rejects.toBeInstanceOf(SlotNotAvailableError);
    await expect(new GetSlotCandidatesUseCase(recovered, candidates, offers, clock).execute(2)).rejects.toThrow('ya fue recuperado');
  });
});

describe('ListSlotOffersUseCase', () => {
  it('lists the offers of an existing slot', async () => {
    const slots = { get: jest.fn().mockResolvedValue(slot()) } as unknown as ReadSlotsPort;
    const offers = { listBySlot: jest.fn().mockResolvedValue([offer]) } as unknown as OffersRepositoryPort;
    const output = await new ListSlotOffersUseCase(slots, offers).execute(2);
    expect(output[0]).toMatchObject({ id: 1, patientId: 'PAC-022', offeredAt: '2026-12-16T12:00:00', answeredAt: null });
  });

  it('fails when the slot does not exist', async () => {
    const slots = { get: jest.fn().mockResolvedValue(null) } as unknown as ReadSlotsPort;
    await expect(new ListSlotOffersUseCase(slots, {} as OffersRepositoryPort).execute(9)).rejects.toBeInstanceOf(SlotNotFoundError);
  });
});

describe('ListSlotsUseCase', () => {
  it('marks each slot as active or not', async () => {
    const slots = {
      list: jest.fn().mockResolvedValue({ items: [slot(), slot({ id: 3, startsAt: new Date('2026-12-16T09:00:00Z') })], total: 2 }),
      professionals: jest.fn().mockResolvedValue([{ id: 'PROF-01', name: 'Dra. Ana' }]),
    } as unknown as ReadSlotsPort;
    const output = await new ListSlotsUseCase(slots, clock).execute({ centerId: 'CEN-01', status: 'recovered' });
    expect(slots.list).toHaveBeenCalledWith({ centerId: 'CEN-01', status: 'recovered', order: 'asc', page: 1, pageSize: 12 });
    expect(output.items.map((item) => item.active)).toEqual([true, false]);
    expect(output).toMatchObject({ total: 2, page: 1, pageSize: 12, professionals: [{ id: 'PROF-01', name: 'Dra. Ana' }] });
  });

  it('limits open slots to those that have not started and narrows by day and hour', async () => {
    const slots = {
      list: jest.fn().mockResolvedValue({ items: [], total: 0 }),
      professionals: jest.fn().mockResolvedValue([]),
    } as unknown as ReadSlotsPort;
    await new ListSlotsUseCase(slots, clock).execute({ centerId: 'CEN-01', status: 'open', date: '2026-12-18', hour: 11, order: 'desc', page: 2, pageSize: 6 });
    expect(slots.list).toHaveBeenCalledWith(
      expect.objectContaining({
        startsFrom: new Date('2026-12-18T11:00:00Z'),
        startsBefore: new Date('2026-12-18T12:00:00Z'),
        order: 'desc',
        page: 2,
        pageSize: 6,
      }),
    );
  });
});

describe('OfferSlotUseCase', () => {
  const build = (over: { slot?: OfferSlot | null; pending?: Offer | null; first?: boolean } = {}) => {
    const slots = { getForUpdate: jest.fn().mockResolvedValue(over.slot === undefined ? slot() : over.slot) } as unknown as ReadSlotsPort;
    const offers = {
      getPendingBySlot: jest.fn().mockResolvedValue(over.pending ?? null),
      patientsAlreadyOffered: jest.fn().mockResolvedValue(['PAC-014']),
      nextOrder: jest.fn().mockResolvedValue(1),
      create: jest.fn().mockResolvedValue(offer),
    } as unknown as OffersRepositoryPort;
    const candidates = {
      find: jest.fn().mockResolvedValue({
        candidates: over.first === false ? [] : [{ patientId: 'PAC-022', waitlistId: 9, reason: 'primera' }],
        totalEligible: 1,
        skipped: [],
      }),
    } as unknown as CandidatesPort;
    return { useCase: new OfferSlotUseCase(slots, offers, candidates, unitOfWork, clock), offers, candidates };
  };

  it('offers the slot to the first candidate who was not offered yet', async () => {
    const { useCase, offers, candidates } = build();
    expect(await useCase.execute(2, 'USR-01')).toMatchObject({ id: 1, patientId: 'PAC-022' });
    expect(candidates.find).toHaveBeenCalledWith(expect.anything(), { excludePatientIds: ['PAC-014'], limit: 1 });
    expect(offers.create).toHaveBeenCalledWith({ slotId: 2, patientId: 'PAC-022', waitlistId: 9, order: 1, reason: 'primera' }, now, 'USR-01');
  });

  it('fails when the slot does not exist, is not available or already has a pending offer', async () => {
    await expect(build({ slot: null }).useCase.execute(2, 'USR-01')).rejects.toBeInstanceOf(SlotNotFoundError);
    await expect(build({ slot: slot({ status: 'recovered' }) }).useCase.execute(2, 'USR-01')).rejects.toBeInstanceOf(SlotNotAvailableError);
    await expect(build({ slot: slot({ startsAt: new Date('2026-12-16T10:00:00Z') }) }).useCase.execute(2, 'USR-01')).rejects.toBeInstanceOf(
      SlotNotAvailableError,
    );
    await expect(build({ pending: offer }).useCase.execute(2, 'USR-01')).rejects.toBeInstanceOf(PendingOfferError);
  });

  it('fails when nobody is left on the waitlist', async () => {
    await expect(build({ first: false }).useCase.execute(2, 'USR-01')).rejects.toBeInstanceOf(NoCandidatesError);
  });
});
