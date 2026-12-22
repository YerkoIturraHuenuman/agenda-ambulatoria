import { Module } from '@nestjs/common';
import { SendReminderUseCase } from './application/useCases/sendReminder.useCase';
import { GenerateRemindersUseCase } from './application/useCases/generateReminders.useCase';
import { ListRemindersUseCase } from './application/useCases/listReminders.useCase';
import { ReminderChannelPort } from './domain/ports/reminderChannel.port';
import { RemindersRepositoryPort } from './domain/ports/remindersRepository.port';
import { RemindersController } from './infrastructure/controllers/reminders.controller';
import { RemindersRepository } from './infrastructure/repositories/reminders.repository';
import { SimulatedChannelService } from './infrastructure/services/simulatedChannel.service';

@Module({
  controllers: [RemindersController],
  providers: [
    GenerateRemindersUseCase,
    ListRemindersUseCase,
    SendReminderUseCase,
    { provide: RemindersRepositoryPort, useClass: RemindersRepository },
    { provide: ReminderChannelPort, useClass: SimulatedChannelService },
  ],
})
export class RemindersModule {}
