import { Injectable } from '@nestjs/common';
import { AppointmentsToRemindPort } from '../../domain/ports/appointmentsToRemind.port';
import { NotificationsServicePort } from '../../domain/ports/notificationsService.port';
import { GenerateRemindersBody, GenerateRemindersDto } from '../dto/reminders.dto';
import { BATCH_SIZE } from '../constants/generateReminders.useCase.constants';

@Injectable()
export class GenerateRemindersUseCase {
  constructor(
    private readonly origin: AppointmentsToRemindPort,
    private readonly notifications: NotificationsServicePort,
  ) {}

  async execute(body: GenerateRemindersBody): Promise<GenerateRemindersDto> {
    const appointments = await this.origin.candidates(body.centerId, body.date);
    const total = { created: 0, updated: 0, skippedBySent: 0 };

    for (let offset = 0; offset < appointments.length; offset += BATCH_SIZE) {
      const batchResult = await this.notifications.generate(body.centerId, appointments.slice(offset, offset + BATCH_SIZE));
      total.created += batchResult.created ?? 0;
      total.updated += batchResult.updated ?? 0;
      total.skippedBySent += batchResult.skippedBySent ?? 0;
    }
    return { centerId: body.centerId, date: body.date, candidates: appointments.length, ...total };
  }
}
