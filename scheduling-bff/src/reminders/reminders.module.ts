import { Module } from '@nestjs/common';
import { GenerateRemindersUseCase } from './application/useCases/generateReminders.useCase';
import { ManageRemindersUseCase } from './application/useCases/manageReminders.useCase';
import { AppointmentsToRemindPort } from './domain/ports/appointmentsToRemind.port';
import { NotificationsServicePort } from './domain/ports/notificationsService.port';
import { RemindersController } from './infrastructure/controllers/reminders.controller';
import { AppointmentsToRemindHttpService } from './infrastructure/services/appointmentsToRemindHttp.service';
import { NotificationsHttpService } from './infrastructure/services/notificationsHttp.service';

@Module({
  controllers: [RemindersController],
  providers: [
    GenerateRemindersUseCase,
    ManageRemindersUseCase,
    { provide: AppointmentsToRemindPort, useClass: AppointmentsToRemindHttpService },
    { provide: NotificationsServicePort, useClass: NotificationsHttpService },
  ],
})
export class RemindersModule {}
