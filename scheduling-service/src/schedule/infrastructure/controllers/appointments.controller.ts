import { Body, Controller, HttpCode, Param, Patch } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SessionClaims } from '@/shared/application/dto/sessionClaims';
import { CurrentActor } from '@/shared/infrastructure/interceptors/guards/currentActor.decorator';
import { ChangeStatusBody, StatusChangeDto } from '../../application/dto/changeStatus.dto';
import { ChangeAppointmentStatusUseCase } from '../../application/useCases/changeAppointmentStatus.useCase';

@ApiTags('appointments')
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly changeStatus: ChangeAppointmentStatusUseCase) {}

  @Patch(':id/status')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Records arrived, no-show or cancelled (and the other R1 steps). If the cancellation releases a slot (R2), it returns it.',
  })
  change(@Param('id') id: string, @Body() body: ChangeStatusBody, @CurrentActor() actor: SessionClaims): Promise<StatusChangeDto> {
    return this.changeStatus.execute(id, body, actor.sub);
  }
}
