import { Module } from '@nestjs/common';
import { ManageOffersUseCase } from './application/useCases/manageOffers.useCase';
import { ListSlotsUseCase } from './application/useCases/listSlots.useCase';
import { GetCandidatesUseCase } from './application/useCases/getCandidates.useCase';
import { SlotsServicePort } from './domain/ports/slotsService.port';
import { OffersController } from './infrastructure/controllers/offers.controller';
import { SlotsController } from './infrastructure/controllers/slots.controller';
import { SlotsHttpService } from './infrastructure/services/slotsHttp.service';

@Module({
  controllers: [SlotsController, OffersController],
  providers: [ListSlotsUseCase, ManageOffersUseCase, GetCandidatesUseCase, { provide: SlotsServicePort, useClass: SlotsHttpService }],
})
export class SlotsModule {}
