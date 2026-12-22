import { Module } from '@nestjs/common';
import { ChangeAppointmentStatusUseCase } from './application/useCases/changeAppointmentStatus.useCase';
import { GetAppointmentsToRemindUseCase } from './application/useCases/getAppointmentsToRemind.useCase';
import { RecoverSlotUseCase } from './application/useCases/recoverSlot.useCase';
import { GetDailyScheduleUseCase } from './application/useCases/getDailySchedule.useCase';
import { ScheduleQueryPort } from './domain/ports/scheduleQuery.port';
import { AppointmentsRepositoryPort } from './domain/ports/appointmentsRepository.port';
import { SlotsRepositoryPort } from './domain/ports/slotsRepository.port';
import { AttendanceHistoryPort } from './domain/ports/attendanceHistory.port';
import { ScheduleController } from './infrastructure/controllers/schedule.controller';
import { RemindersController } from './infrastructure/controllers/reminders.controller';
import { AppointmentsController } from './infrastructure/controllers/appointments.controller';
import { AppointmentsRepository } from './infrastructure/repositories/appointments.repository';
import { SlotsRepository } from './infrastructure/repositories/slots.repository';
import { ScheduleQueryRepository } from './infrastructure/repositories/scheduleQuery.repository';
import { AttendanceHistoryRepository } from './infrastructure/repositories/attendanceHistory.repository';

@Module({
  controllers: [ScheduleController, AppointmentsController, RemindersController],
  providers: [
    GetDailyScheduleUseCase,
    ChangeAppointmentStatusUseCase,
    RecoverSlotUseCase,
    GetAppointmentsToRemindUseCase,
    { provide: AppointmentsRepositoryPort, useClass: AppointmentsRepository },
    { provide: SlotsRepositoryPort, useClass: SlotsRepository },
    { provide: ScheduleQueryPort, useClass: ScheduleQueryRepository },
    { provide: AttendanceHistoryPort, useClass: AttendanceHistoryRepository },
  ],
  exports: [RecoverSlotUseCase],
})
export class ScheduleModule {}
