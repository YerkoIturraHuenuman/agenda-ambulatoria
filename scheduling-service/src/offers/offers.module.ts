import { Module } from '@nestjs/common';
import { ScheduleModule } from '@/schedule/schedule.module';
import { WaitlistModule } from '@/waitlist/waitlist.module';
import { ListSlotOffersUseCase } from './application/useCases/listSlotOffers.useCase';
import { OfferSlotUseCase } from './application/useCases/offerSlot.useCase';
import { RecordOfferResponseUseCase } from './application/useCases/recordOfferResponse.useCase';
import { ListSlotsUseCase } from './application/useCases/listSlots.useCase';
import { GetSlotCandidatesUseCase } from './application/useCases/getSlotCandidates.useCase';
import { OffersRepositoryPort } from './domain/ports/offersRepository.port';
import { SlotRecoveryPort } from './domain/ports/slotRecovery.port';
import { CandidatesPort } from './domain/ports/candidates.port';
import { ReadSlotsPort } from './domain/ports/readSlots.port';
import { OffersController } from './infrastructure/controllers/offers.controller';
import { SlotsController } from './infrastructure/controllers/slots.controller';
import { OffersRepository } from './infrastructure/repositories/offers.repository';
import { SlotRecoveryService } from './infrastructure/services/slotRecovery.service';
import { ReadSlotsRepository } from './infrastructure/repositories/readSlots.repository';
import { WaitlistCandidatesService } from './infrastructure/services/waitlistCandidates.service';

@Module({
  imports: [WaitlistModule, ScheduleModule],
  controllers: [SlotsController, OffersController],
  providers: [
    ListSlotsUseCase,
    GetSlotCandidatesUseCase,
    OfferSlotUseCase,
    RecordOfferResponseUseCase,
    ListSlotOffersUseCase,
    { provide: OffersRepositoryPort, useClass: OffersRepository },
    { provide: SlotRecoveryPort, useClass: SlotRecoveryService },
    { provide: ReadSlotsPort, useClass: ReadSlotsRepository },
    { provide: CandidatesPort, useClass: WaitlistCandidatesService },
  ],
})
export class OffersModule {}
