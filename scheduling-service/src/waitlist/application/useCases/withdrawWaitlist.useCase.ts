import { Injectable } from '@nestjs/common';
import { WaitlistRepositoryPort } from '../../domain/ports/waitlistRepository.port';

@Injectable()
export class WithdrawFromWaitlistUseCase {
  constructor(private readonly waitlist: WaitlistRepositoryPort) {}

  execute(input: { patientId: string; centerId: string; specialtyCode: number }): Promise<void> {
    return this.waitlist.markAssigned(input.patientId, input.centerId, input.specialtyCode);
  }
}
