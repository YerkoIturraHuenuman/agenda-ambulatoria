import { ParseIdPipe } from '@/shared/infrastructure/interceptors/pipes/parseId.pipe';
import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EmitsChange } from '@/shared/infrastructure/interceptors/emitsChange.decorator';
import { CandidatesQuery, ListSlotsQuery } from '../../application/dto/slots.dto';
import { ManageOffersUseCase } from '../../application/useCases/manageOffers.useCase';
import { ListSlotsUseCase } from '../../application/useCases/listSlots.useCase';
import { GetCandidatesUseCase } from '../../application/useCases/getCandidates.useCase';

@ApiTags('slots')
@ApiBearerAuth()
@Controller('slots')
export class SlotsController {
  constructor(
    private readonly listSlots: ListSlotsUseCase,
    private readonly getCandidates: GetCandidatesUseCase,
    private readonly offers: ManageOffersUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Released slots of the center' })
  list(@Query() query: ListSlotsQuery) {
    return this.listSlots.execute(query);
  }

  @Get(':id/candidates')
  @ApiOperation({ summary: 'Who to offer the slot to first and why' })
  candidates(@Param('id', ParseIdPipe) id: number, @Query() query: CandidatesQuery) {
    return this.getCandidates.execute(id, query.limit);
  }

  @EmitsChange({
    type: 'slot.offered',
    data: (response, request) => ({ slotId: Number(request.params.id), patientId: response?.patientId }),
  })
  @Post(':id/offers')
  @ApiOperation({ summary: 'Offers the slot to the first eligible person who has not received it yet' })
  offer(@Param('id', ParseIdPipe) id: number) {
    return this.offers.offer(id);
  }

  @Get(':id/offers')
  @ApiOperation({ summary: 'Offer history of the slot: to whom, when and what they answered' })
  history(@Param('id', ParseIdPipe) id: number) {
    return this.offers.history(id);
  }
}
