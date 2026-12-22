import { RemindersFilter } from '../../domain/entities/remindersFilter.entity';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '../constants/remindersFilter.mapper.constants';
import { ListRemindersQuery } from '../dto/reminders.dto';

export abstract class RemindersFilterMapper {
  static toModel(query: ListRemindersQuery): RemindersFilter {
    return {
      centerId: query.centerId,
      date: query.date,
      status: query.status,
      search: query.search,
      page: query.page ?? DEFAULT_PAGE,
      pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
    };
  }
}
