import { Module } from '@nestjs/common';
import { ChangeAppointmentStatusUseCase } from './application/useCases/changeAppointmentStatus.useCase';
import { GetScheduleUseCase } from './application/useCases/getSchedule.useCase';
import { SchedulingServicePort } from './domain/ports/schedulingService.port';
import { AppointmentsController } from './infrastructure/controllers/appointments.controller';
import { ScheduleController } from './infrastructure/controllers/schedule.controller';
import { SchedulingHttpService } from './infrastructure/services/schedulingHttp.service';

@Module({
  controllers: [ScheduleController, AppointmentsController],
  providers: [GetScheduleUseCase, ChangeAppointmentStatusUseCase, { provide: SchedulingServicePort, useClass: SchedulingHttpService }],
})
export class ScheduleModule {}
