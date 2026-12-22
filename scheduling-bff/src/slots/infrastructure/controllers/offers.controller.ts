import { ParseIdPipe } from '@/shared/infrastructure/interceptors/pipes/parseId.pipe';
import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EmitsChange } from '@/shared/infrastructure/interceptors/emitsChange.decorator';
import { RecordResponseBody } from '../../application/dto/slots.dto';
import { ManageOffersUseCase } from '../../application/useCases/manageOffers.useCase';

@ApiTags('offers')
@ApiBearerAuth()
@Controller('offers')
export class OffersController {
  constructor(private readonly offers: ManageOffersUseCase) {}

  @EmitsChange({
    type: 'offer.responded',
    data: (response, request) => ({ offerId: Number(request.params.id), slotId: response?.offer?.slotId, patientId: response?.offer?.patientId, response: response?.offer?.response, recovered: Boolean(response?.createdAppointment) }),
  })
  @Post(':id/response')
  @HttpCode(200)
  @ApiOperation({ summary: 'Records whether they accepted, rejected or did not answer; if they do not accept, it goes to the next person' })
  response(@Param('id', ParseIdPipe) id: number, @Body() body: RecordResponseBody) {
    return this.offers.recordResponse(id, body);
  }
}
