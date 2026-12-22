import { ClockPort } from '@/shared/application/ports/clock.port';
import { Appointment, AppointmentStatus } from '../../../domain/entities/appointment.entity';
import { Slot, NewSlot } from '../../../domain/entities/slot.entity';
import { AttendanceBeforeDayError } from '../../../domain/errors/attendanceBeforeDay.error';
import { AppointmentNotFoundError } from '../../../domain/errors/appointmentNotFound.error';
import { InvalidTransitionError } from '../../../domain/errors/invalidTransition.error';
import { AppointmentsRepositoryPort } from '../../../domain/ports/appointmentsRepository.port';
import { SlotsRepositoryPort } from '../../../domain/ports/slotsRepository.port';
import { ChangeAppointmentStatusUseCase } from '../changeAppointmentStatus.useCase';
import { unitOfWork } from './changeAppointmentStatus.useCase.fixtures';

class AppointmentsFake extends AppointmentsRepositoryPort {
  transitions: Array<{ id: string; from: string; to: string; user: string }> = [];
  constructor(private appointment: Appointment | null) {
    super();
  }
  async getForUpdate() {
    return this.appointment;
  }
  async saveTransition(appointment: Appointment, from: AppointmentStatus, user: string) {
    this.transitions.push({ id: appointment.id, from, to: appointment.status, user });
  }
  async findAppointmentOverlaps() {
    return null;
  }
  async createFromSlot() {
    return 'CIT-NEW';
  }
}

class SlotsFake extends SlotsRepositoryPort {
  created: NewSlot[] = [];
  async getForUpdate() {
    return null;
  }
  async markRecovered() {}
  async create(slot: NewSlot, releasedAt: Date, releasedBy: string): Promise<Slot> {
    this.created.push(slot);
    return { id: 1, ...slot, status: 'open', releasedAt, releasedBy };
  }
}
const clock = (isoDate: string): ClockPort => ({ now: () => new Date(isoDate) });
const appointment = (status: AppointmentStatus) =>
  new Appointment('CIT-1', 'CEN-01', 'PROF-01', 'B1', 3, 'PAC-001', new Date('2026-12-17T10:00:00Z'), 30, status);

describe('ChangeAppointmentStatusUseCase', () => {
  it('cancelling in advance stores the transition and releases the slot', async () => {
    const appointments = new AppointmentsFake(appointment('confirmed'));
    const slots = new SlotsFake();
    const useCase = new ChangeAppointmentStatusUseCase(appointments, slots, unitOfWork, clock('2026-12-16T12:00:00Z'));

    const outcome = await useCase.execute('CIT-1', { status: 'cancelled' }, 'USR-01');

    expect(outcome.appointment).toMatchObject({ previousStatus: 'confirmed', status: 'cancelled' });
    expect(outcome.releasedSlot).toMatchObject({ appointmentId: 'CIT-1', centerId: 'CEN-01', specialtyCode: 3, status: 'open' });
    expect(appointments.transitions).toEqual([{ id: 'CIT-1', from: 'confirmed', to: 'cancelled', user: 'USR-01' }]);
    expect(slots.created).toHaveLength(1);
  });

  it('CA3: cancelling 30 minutes before changes the status but does not create a slot', async () => {
    const slots = new SlotsFake();
    const useCase = new ChangeAppointmentStatusUseCase(new AppointmentsFake(appointment('confirmed')), slots, unitOfWork, clock('2026-12-17T09:30:00Z'));

    const outcome = await useCase.execute('CIT-1', { status: 'cancelled' }, 'USR-01');

    expect(outcome.appointment.status).toBe('cancelled');
    expect(outcome.releasedSlot).toBeNull();
    expect(slots.created).toHaveLength(0);
  });

  it('CA4: marking an attended appointment as no_show is rejected and writes nothing', async () => {
    const appointments = new AppointmentsFake(appointment('attended'));
    const slots = new SlotsFake();
    const useCase = new ChangeAppointmentStatusUseCase(appointments, slots, unitOfWork, clock('2026-12-17T11:00:00Z'));

    await expect(useCase.execute('CIT-1', { status: 'no_show' }, 'USR-01')).rejects.toBeInstanceOf(
      InvalidTransitionError,
    );
    expect(appointments.transitions).toHaveLength(0);
    expect(slots.created).toHaveLength(0);
  });

  it('rejects the arrival before the day of the appointment and writes nothing', async () => {
    const appointments = new AppointmentsFake(appointment('confirmed'));
    const useCase = new ChangeAppointmentStatusUseCase(appointments, new SlotsFake(), unitOfWork, clock('2026-12-16T12:00:00Z'));

    await expect(useCase.execute('CIT-1', { status: 'arrived' }, 'USR-01')).rejects.toBeInstanceOf(AttendanceBeforeDayError);
    expect(appointments.transitions).toHaveLength(0);
  });

  it('accepts an early arrival on the day of the appointment', async () => {
    const useCase = new ChangeAppointmentStatusUseCase(new AppointmentsFake(appointment('confirmed')), new SlotsFake(), unitOfWork, clock('2026-12-17T08:00:00Z'));

    await expect(useCase.execute('CIT-1', { status: 'arrived' }, 'USR-01')).resolves.toMatchObject({ appointment: { status: 'arrived' } });
  });

  it('non-existent appointment', async () => {
    const useCase = new ChangeAppointmentStatusUseCase(new AppointmentsFake(null), new SlotsFake(), unitOfWork, clock('2026-12-16T12:00:00Z'));
    await expect(useCase.execute('CIT-9', { status: 'confirmed' }, 'USR-01')).rejects.toBeInstanceOf(
      AppointmentNotFoundError,
    );
  });
});
