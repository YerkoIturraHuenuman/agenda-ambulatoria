import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ReminderCandidatesQuery } from '../../application/dto/reminderCandidates.dto';
import { GetAppointmentsToRemindUseCase } from '../../application/useCases/getAppointmentsToRemind.useCase';

@ApiTags('reminders')
@Controller('reminders')
export class RemindersController {
  constructor(private readonly appointmentsToRemind: GetAppointmentsToRemindUseCase) {}

  @Get('candidates')
  @ApiOperation({ summary: 'Appointments to confirm for the day, with each person\'s no-show risk' })
  candidates(@Query() query: ReminderCandidatesQuery) {
    return this.appointmentsToRemind.execute(query);
  }
}
