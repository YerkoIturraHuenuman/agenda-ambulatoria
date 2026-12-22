import { RemindersFilter } from '../../domain/entities/remindersFilter.entity';
import { ReminderCandidatesQuery } from '../dto/reminderCandidates.dto';

export abstract class RemindersFilterMapper {
  static toModel(query: ReminderCandidatesQuery): RemindersFilter {
    return { centerId: query.centerId, date: query.date };
  }
}
