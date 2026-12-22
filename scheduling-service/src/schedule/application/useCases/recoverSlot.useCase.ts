import { Injectable } from '@nestjs/common';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { UnitOfWorkPort } from '@/shared/application/ports/unitOfWork.port';
import { SlotNotRecoverableError } from '../../domain/errors/slotNotRecoverable.error';
import { PatientWithAppointmentError } from '../../domain/errors/patientWithAppointment.error';
import { AppointmentsRepositoryPort } from '../../domain/ports/appointmentsRepository.port';
import { SlotsRepositoryPort } from '../../domain/ports/slotsRepository.port';
import { RECOVERED_SLOT_CONSULTATION_TYPE } from '../constants/recoverSlot.useCase.constants';

export interface RecoverSlotInput {
  slotId: number;
  patientId: string;
  identifierType: number;
}

@Injectable()
export class RecoverSlotUseCase {
  constructor(
    private readonly slots: SlotsRepositoryPort,
    private readonly appointments: AppointmentsRepositoryPort,
    private readonly unitOfWork: UnitOfWorkPort,
    private readonly clock: ClockPort,
  ) {}

  async execute(input: RecoverSlotInput): Promise<{ appointmentId: string }> {
    return this.unitOfWork.run(async () => {
      const slot = await this.slots.getForUpdate(input.slotId);
      if (!slot) throw new SlotNotRecoverableError(input.slotId, 'no existe');
      if (slot.status !== 'open') throw new SlotNotRecoverableError(slot.id, 'ya fue recuperado');

      const now = this.clock.now();
      if (slot.startsAt.getTime() <= now.getTime()) throw new SlotNotRecoverableError(slot.id, 'su hora de inicio ya pasó');

      const clash = await this.appointments.findAppointmentOverlaps(input.patientId, slot.startsAt, slot.endsAt);
      if (clash) throw new PatientWithAppointmentError(input.patientId, clash);

      const appointmentId = await this.appointments.createFromSlot({
        centerId: slot.centerId,
        professionalId: slot.professionalId,
        room: slot.room,
        specialtyCode: slot.specialtyCode,
        consultationTypeCode: RECOVERED_SLOT_CONSULTATION_TYPE,
        patientId: input.patientId,
        identifierType: input.identifierType,
        startsAt: slot.startsAt,
        durationMin: Math.round((slot.endsAt.getTime() - slot.startsAt.getTime()) / 60_000),
      });
      await this.slots.markRecovered(slot.id, appointmentId, now);
      return { appointmentId };
    });
  }
}
