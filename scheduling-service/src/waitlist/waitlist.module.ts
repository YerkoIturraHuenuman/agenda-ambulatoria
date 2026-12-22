import { Module } from '@nestjs/common';
import { FindSlotCandidatesUseCase } from './application/useCases/findSlotCandidates.useCase';
import { WithdrawFromWaitlistUseCase } from './application/useCases/withdrawWaitlist.useCase';
import { ListWaitlistUseCase } from './application/useCases/listWaitlist.useCase';
import { WaitlistRepositoryPort } from './domain/ports/waitlistRepository.port';
import { WaitlistController } from './infrastructure/controllers/waitlist.controller';
import { WaitlistRepository } from './infrastructure/repositories/waitlist.repository';

@Module({
  controllers: [WaitlistController],
  providers: [
    FindSlotCandidatesUseCase,
    ListWaitlistUseCase,
    WithdrawFromWaitlistUseCase,
    { provide: WaitlistRepositoryPort, useClass: WaitlistRepository },
  ],
  exports: [FindSlotCandidatesUseCase, WithdrawFromWaitlistUseCase],
})
export class WaitlistModule {}
