import { ClockPort } from '@/shared/application/ports/clock.port';
import { UnitOfWorkPort } from '@/shared/application/ports/unitOfWork.port';
import { PatientWithAppointmentError } from '../../../domain/errors/patientWithAppointment.error';
import { SlotNotRecoverableError } from '../../../domain/errors/slotNotRecoverable.error';
import { AppointmentsRepositoryPort } from '../../../domain/ports/appointmentsRepository.port';
import { SlotsRepositoryPort } from '../../../domain/ports/slotsRepository.port';
import { RecoverSlotUseCase } from '../recoverSlot.useCase';

const now = new Date('2026-12-16T12:00:00Z');
const slot = (over: Record<string, unknown> = {}) => ({
  id: 2,
  status: 'open',
  centerId: 'CEN-01',
  professionalId: 'PROF-01',
  room: 'B1',
  specialtyCode: 3,
  startsAt: new Date('2026-12-16T15:00:00Z'),
  endsAt: new Date('2026-12-16T15:30:00Z'),
  ...over,
});

const build = (found: unknown, clash: string | null = null) => {
  const slots = { getForUpdate: jest.fn().mockResolvedValue(found), markRecovered: jest.fn() } as unknown as SlotsRepositoryPort;
  const appointments = {
    findAppointmentOverlaps: jest.fn().mockResolvedValue(clash),
    createFromSlot: jest.fn().mockResolvedValue('CIT-1001'),
  } as unknown as AppointmentsRepositoryPort;
  const unitOfWork = { run: (work: () => Promise<unknown>) => work() } as UnitOfWorkPort;
  const clock = { now: () => now } as ClockPort;
  return { useCase: new RecoverSlotUseCase(slots, appointments, unitOfWork, clock), slots, appointments };
};

describe('RecoverSlotUseCase', () => {
  const input = { slotId: 2, patientId: 'PAC-014', identifierType: 7 };

  it('creates the appointment from the slot and marks it recovered', async () => {
    const { useCase, slots, appointments } = build(slot());
    expect(await useCase.execute(input)).toEqual({ appointmentId: 'CIT-1001' });
    expect(appointments.createFromSlot).toHaveBeenCalledWith(expect.objectContaining({ patientId: 'PAC-014', durationMin: 30, room: 'B1' }));
    expect(slots.markRecovered).toHaveBeenCalledWith(2, 'CIT-1001', now);
  });

  it('rejects a missing, recovered or expired slot', async () => {
    await expect(build(null).useCase.execute(input)).rejects.toBeInstanceOf(SlotNotRecoverableError);
    await expect(build(slot({ status: 'recovered' })).useCase.execute(input)).rejects.toThrow('ya fue recuperado');
    await expect(build(slot({ startsAt: new Date('2026-12-16T11:00:00Z') })).useCase.execute(input)).rejects.toThrow('ya pasó');
  });

  it('rejects a patient with another appointment at the same hour (R4)', async () => {
    await expect(build(slot(), 'CIT-0086').useCase.execute(input)).rejects.toBeInstanceOf(PatientWithAppointmentError);
  });
});
