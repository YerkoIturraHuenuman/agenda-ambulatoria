import { Injectable } from '@nestjs/common';
import { Json } from '@/shared/application/dto/json';
import { SchedulingServicePort } from '../../domain/ports/schedulingService.port';
import { GetScheduleQuery } from '../dto/getSchedule.query';

@Injectable()
export class GetScheduleUseCase {
  constructor(private readonly schedule: SchedulingServicePort) {}

  async execute(query: GetScheduleQuery): Promise<Json> {
    const [schedule, slots] = await Promise.allSettled([
      this.schedule.dailySchedule(query),
      this.schedule.openSlots(query.centerId),
    ]);
    if (schedule.status === 'rejected') throw schedule.reason;

    return {
      ...schedule.value,
      openSlots: slots.status === 'fulfilled' ? { total: slots.value.total } : null,
      warnings: slots.status === 'fulfilled' ? [] : ['No se pudieron cargar los cupos liberados. Reintenta en unos segundos.'],
    };
  }
}
