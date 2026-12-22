import { Body, Controller, HttpCode, Param, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EmitsChange } from '@/shared/infrastructure/interceptors/emitsChange.decorator';
import { ChangeStatusBody } from '../../application/dto/changeStatus.body';
import { ChangeAppointmentStatusUseCase } from '../../application/useCases/changeAppointmentStatus.useCase';

@ApiTags('appointments')
@ApiBearerAuth()
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly changeStatus: ChangeAppointmentStatusUseCase) {}

  @EmitsChange({
    type: 'appointment.status_changed',
    data: (response, request) => ({ appointmentId: request.params.id, status: response.appointment?.status, slotReleased: Boolean(response.releasedSlot), releasedSlotId: response.releasedSlot?.id, releasedSlotStartsAt: response.releasedSlot?.startsAt }),
  })
  @Patch(':id/status')
  @HttpCode(200)
  @ApiOperation({ summary: 'Records arrived, no-show or cancelled. If the cancellation releases a slot, it returns it.' })
  change(@Param('id') id: string, @Body() body: ChangeStatusBody) {
    return this.changeStatus.execute(id, body);
  }
}
