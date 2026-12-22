import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DailyScheduleDto } from '../../application/dto/dailySchedule.dto';
import { GetScheduleQuery } from '../../application/dto/getSchedule.query';
import { GetDailyScheduleUseCase } from '../../application/useCases/getDailySchedule.useCase';

@ApiTags('schedule')
@Controller('schedule')
export class ScheduleController {
  constructor(private readonly getSchedule: GetDailyScheduleUseCase) {}

  @Get()
  @ApiOperation({ summary: 'Daily schedule by professional and room, with each appointment\'s status and risk mark (R7)' })
  get(@Query() query: GetScheduleQuery): Promise<DailyScheduleDto> {
    return this.getSchedule.execute(query);
  }
}
