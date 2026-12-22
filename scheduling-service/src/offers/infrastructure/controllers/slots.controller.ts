import { Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CandidatesQuery } from '../../application/dto/slotCandidates.dto';
import { ListSlotsQuery } from '../../application/dto/listSlots.query';
import { SessionClaims } from '@/shared/application/dto/sessionClaims';
import { CurrentActor } from '@/shared/infrastructure/interceptors/guards/currentActor.decorator';
import { ListSlotOffersUseCase } from '../../application/useCases/listSlotOffers.useCase';
import { OfferSlotUseCase } from '../../application/useCases/offerSlot.useCase';
import { ListSlotsUseCase } from '../../application/useCases/listSlots.useCase';
import { GetSlotCandidatesUseCase } from '../../application/useCases/getSlotCandidates.useCase';

@ApiTags('slots')
@Controller('slots')
export class SlotsController {
  constructor(
    private readonly listSlots: ListSlotsUseCase,
    private readonly getCandidates: GetSlotCandidatesUseCase,
    private readonly offerSlot: OfferSlotUseCase,
    private readonly listOffers: ListSlotOffersUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Released slots of the center' })
  list(@Query() query: ListSlotsQuery) {
    return this.listSlots.execute(query);
  }

  @Get(':id/candidates')
  @ApiOperation({ summary: 'Who to offer the slot to first and why (R3, R4)' })
  candidates(@Param('id', ParseIntPipe) id: number, @Query() query: CandidatesQuery) {
    return this.getCandidates.execute(id, query.limit);
  }

  @Post(':id/offers')
  @ApiOperation({ summary: 'Offers the slot to the first eligible person who has not received it yet' })
  offer(@Param('id', ParseIntPipe) id: number, @CurrentActor() actor: SessionClaims) {
    return this.offerSlot.execute(id, actor.sub);
  }

  @Get(':id/offers')
  @ApiOperation({ summary: 'Offer history of the slot: to whom, when and what they answered' })
  offers(@Param('id', ParseIntPipe) id: number) {
    return this.listOffers.execute(id);
  }
}
