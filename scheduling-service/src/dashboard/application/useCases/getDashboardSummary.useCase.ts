import { Injectable } from '@nestjs/common';
import { toLocalIso } from '@/shared/application/dto/localTime';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { DashboardQueryPort } from '../../domain/ports/dashboardQuery.port';
import { DashboardQuery, DashboardSummaryDto } from '../dto/dashboard.dto';
import { DashboardFilterMapper } from '../mappers/dashboardFilter.mapper';

@Injectable()
export class GetDashboardSummaryUseCase {
  constructor(
    private readonly dashboard: DashboardQueryPort,
    private readonly clock: ClockPort,
  ) {}

  async execute(query: DashboardQuery): Promise<DashboardSummaryDto> {
    const period = DashboardFilterMapper.toPeriod(query);
    const now = this.clock.now();
    const summary = await this.dashboard.summary(period, now);
    return { centerId: period.centerId, period: { from: period.from, to: period.to }, referenceDate: toLocalIso(now), ...summary };
  }
}
