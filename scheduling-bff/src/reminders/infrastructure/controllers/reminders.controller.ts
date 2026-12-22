import { ParseIdPipe } from '@/shared/infrastructure/interceptors/pipes/parseId.pipe';
import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EmitsChange } from '@/shared/infrastructure/interceptors/emitsChange.decorator';
import { GenerateRemindersBody, ListRemindersQuery } from '../../application/dto/reminders.dto';
import { GenerateRemindersUseCase } from '../../application/useCases/generateReminders.useCase';
import { ManageRemindersUseCase } from '../../application/useCases/manageReminders.useCase';

@ApiTags('reminders')
@ApiBearerAuth()
@Controller('reminders')
export class RemindersController {
  constructor(
    private readonly generate: GenerateRemindersUseCase,
    private readonly manage: ManageRemindersUseCase,
  ) {}

  @EmitsChange({ type: 'reminders.generated', data: (_res, request) => ({ date: request.body?.date }) })
  @Post('generate')
  @HttpCode(200)
  @ApiOperation({ summary: 'Builds the day\'s reminder queue with the appointments to confirm and their risk' })
  generateQueue(@Body() body: GenerateRemindersBody) {
    return this.generate.execute(body);
  }

  @Get()
  @ApiOperation({ summary: 'Reminder queue, from highest to lowest no-show risk' })
  list(@Query() query: ListRemindersQuery) {
    return this.manage.list(query);
  }

  @EmitsChange({
    type: 'reminder.sent',
    data: (response, request) => ({ reminderId: Number(request.params.id), patientId: response?.patientId }),
  })
  @Post(':id/send')
  @HttpCode(200)
  @ApiOperation({ summary: 'Sends the reminder through the channel (simulated)' })
  send(@Param('id', ParseIdPipe) id: number) {
    return this.manage.send(id);
  }
}
