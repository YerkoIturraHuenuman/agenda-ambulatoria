import { Injectable } from '@nestjs/common';
import { PageDto } from '@/shared/application/dto/page.dto';
import { toLocalIso } from '@/shared/application/dto/localTime';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { DashboardQueryPort } from '../../domain/ports/dashboardQuery.port';
import { LostAppointmentDto, LostAppointmentsQuery } from '../dto/dashboard.dto';
import { DashboardFilterMapper } from '../mappers/dashboardFilter.mapper';

@Injectable()
export class ListLostAppointmentsUseCase {
  constructor(
    private readonly dashboard: DashboardQueryPort,
    private readonly clock: ClockPort,
  ) {}

  async execute(query: LostAppointmentsQuery): Promise<PageDto<LostAppointmentDto>> {
    const { page, pageSize, reason, ...period } = DashboardFilterMapper.toLostFilter(query);
    const { items, total } = await this.dashboard.lostAppointments(period, reason, pageSize, (page - 1) * pageSize, this.clock.now());
    return { items: items.map((appointment) => ({ ...appointment, startsAt: toLocalIso(appointment.startsAt) })), total, page, pageSize };
  }
}
