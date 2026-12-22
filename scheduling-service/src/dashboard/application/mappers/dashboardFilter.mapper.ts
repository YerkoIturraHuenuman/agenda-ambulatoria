import { DashboardPeriodRules } from '../../domain/rules/dashboardPeriod.rules';
import { DashboardPeriod, LostAppointmentsFilter, OffersHistoryFilter } from '../../domain/entities/dashboardFilter.entity';
import { DEFAULT_LOST_PAGE_SIZE, DEFAULT_OFFERS_PAGE_SIZE, DEFAULT_PAGE } from '../constants/dashboardFilter.mapper.constants';
import { DashboardQuery, LostAppointmentsQuery, OffersHistoryQuery } from '../dto/dashboard.dto';

export abstract class DashboardFilterMapper {
  static toPeriod(query: DashboardQuery): DashboardPeriod {
    DashboardPeriodRules.assertOrdered(query.from, query.to);
    return { centerId: query.centerId, from: query.from, to: query.to };
  }

  static toLostFilter(query: LostAppointmentsQuery): LostAppointmentsFilter {
    return {
      ...DashboardFilterMapper.toPeriod(query),
      reason: query.reason,
      search: query.search,
      page: query.page ?? DEFAULT_PAGE,
      pageSize: query.pageSize ?? DEFAULT_LOST_PAGE_SIZE,
    };
  }

  static toOffersFilter(query: OffersHistoryQuery): OffersHistoryFilter {
    return {
      ...DashboardFilterMapper.toPeriod(query),
      response: query.response,
      search: query.search,
      page: query.page ?? DEFAULT_PAGE,
      pageSize: query.pageSize ?? DEFAULT_OFFERS_PAGE_SIZE,
    };
  }
}
