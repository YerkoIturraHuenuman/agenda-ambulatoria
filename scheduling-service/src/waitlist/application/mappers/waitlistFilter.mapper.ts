import { WaitlistFilter } from '../../domain/entities/waitlistFilter.entity';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '../constants/waitlistFilter.mapper.constants';
import { ListWaitlistQuery } from '../dto/listWaitlist.dto';

export abstract class WaitlistFilterMapper {
  static toModel(query: ListWaitlistQuery): WaitlistFilter {
    return {
      centerId: query.centerId,
      specialtyCode: query.specialtyCode,
      page: query.page ?? DEFAULT_PAGE,
      pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
    };
  }
}
