import { Injectable } from '@nestjs/common';
import { PageDto } from '@/shared/application/dto/page.dto';
import { toLocalIso } from '@/shared/application/dto/localTime';
import { ReminderRules } from '../../domain/rules/reminder.rules';
import { RemindersRepositoryPort } from '../../domain/ports/remindersRepository.port';
import { ListRemindersQuery, ReminderDto } from '../dto/reminders.dto';
import { RemindersFilterMapper } from '../mappers/remindersFilter.mapper';

@Injectable()
export class ListRemindersUseCase {
  constructor(private readonly reminders: RemindersRepositoryPort) {}

  async execute(query: ListRemindersQuery): Promise<PageDto<ReminderDto>> {
    const { page, pageSize, ...filter } = RemindersFilterMapper.toModel(query);
    const { items, total } = await this.reminders.list(filter, pageSize, (page - 1) * pageSize);
    return {
      total,
      page,
      pageSize,
      items: items.map((reminder) => ({
        id: reminder.id,
        position: reminder.position,
        appointmentId: reminder.appointmentId,
        patientId: reminder.patientId,
        appointmentStartsAt: toLocalIso(reminder.appointmentStartsAt),
        professional: reminder.professional,
        specialty: reminder.specialty,
        room: reminder.room,
        noShows90d: reminder.noShows90d,
        noShowRisk: reminder.noShowRisk,
        reason: ReminderRules.explainPriority(reminder),
        status: reminder.status,
        channel: reminder.channel,
        sentAt: reminder.sentAt && toLocalIso(reminder.sentAt),
        sentBy: reminder.sentBy,
      })),
    };
  }
}
