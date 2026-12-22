import { Injectable } from '@nestjs/common';
import { RecoverSlotUseCase } from '@/schedule/application/useCases/recoverSlot.useCase';
import { WithdrawFromWaitlistUseCase } from '@/waitlist/application/useCases/withdrawWaitlist.useCase';
import { SlotRecoveryPort } from '../../domain/ports/slotRecovery.port';

@Injectable()
export class SlotRecoveryService extends SlotRecoveryPort {
  constructor(
    private readonly recoverSlot: RecoverSlotUseCase,
    private readonly withdrawFromWaitlist: WithdrawFromWaitlistUseCase,
  ) {
    super();
  }

  async recover(recovery: Parameters<SlotRecoveryPort['recover']>[0]): Promise<{ appointmentId: string }> {
    const recovered = await this.recoverSlot.execute({
      slotId: recovery.slotId,
      patientId: recovery.patientId,
      identifierType: recovery.identifierType,
    });
    await this.withdrawFromWaitlist.execute({
      patientId: recovery.patientId,
      centerId: recovery.centerId,
      specialtyCode: recovery.specialtyCode,
    });
    return recovered;
  }
}
