import { ScheduleFilter } from '../../domain/entities/scheduleFilter.entity';
import { DEFAULT_PAGE_SIZE } from '../constants/scheduleFilter.mapper.constants';
import { GetScheduleQuery } from '../dto/getSchedule.query';

export abstract class ScheduleFilterMapper {
  static toModel(query: GetScheduleQuery): ScheduleFilter {
    return {
      date: query.date,
      centerId: query.centerId,
      professionalId: query.professionalId,
      status: query.status,
      riskOnly: query.riskOnly,
      hour: query.hour,
      offset: query.cursor ? Number.parseInt(query.cursor, 10) : 0,
      limit: query.limit ?? DEFAULT_PAGE_SIZE,
    };
  }
}
