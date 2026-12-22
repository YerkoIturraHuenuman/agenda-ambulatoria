import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SessionClaims } from '@/shared/application/dto/sessionClaims';
import { CurrentActor } from '@/shared/infrastructure/interceptors/guards/currentActor.decorator';
import { GenerateRemindersBody, ListRemindersQuery } from '../../application/dto/reminders.dto';
import { SendReminderUseCase } from '../../application/useCases/sendReminder.useCase';
import { GenerateRemindersUseCase } from '../../application/useCases/generateReminders.useCase';
import { ListRemindersUseCase } from '../../application/useCases/listReminders.useCase';

@ApiTags('reminders')
@Controller('reminders')
export class RemindersController {
  constructor(
    private readonly generate: GenerateRemindersUseCase,
    private readonly list: ListRemindersUseCase,
    private readonly send: SendReminderUseCase,
  ) {}

  @Post('generate')
  @HttpCode(200)
  @ApiOperation({ summary: 'Loads the appointments to remind (idempotent per appointment)' })
  generateBatch(@Body() body: GenerateRemindersBody) {
    return this.generate.execute(body);
  }

  @Get()
  @ApiOperation({ summary: 'Reminder queue of the day, from highest to lowest no-show risk' })
  queue(@Query() query: ListRemindersQuery) {
    return this.list.execute(query);
  }

  @Post(':id/send')
  @HttpCode(200)
  @ApiOperation({ summary: 'Marks the reminder as sent through the channel (simulated)' })
  sendOne(@Param('id', ParseIntPipe) id: number, @CurrentActor() actor: SessionClaims) {
    return this.send.execute(id, actor.sub);
  }
}
