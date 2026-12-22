import { Inject, Injectable } from '@nestjs/common';
import { Json } from '@/shared/application/dto/json';
import { SCHEDULING_CLIENT } from '@/shared/infrastructure/constants/http.module.constants';
import { UpstreamClient } from '@/shared/infrastructure/http/upstreamClient';
import { AppointmentsToRemindPort } from '../../domain/ports/appointmentsToRemind.port';

@Injectable()
export class AppointmentsToRemindHttpService extends AppointmentsToRemindPort {
  constructor(@Inject(SCHEDULING_CLIENT) private readonly schedule: UpstreamClient) {
    super();
  }
  candidates(centerId: string, date: string): Promise<Json[]> {
    return this.schedule.get<Json[]>('/api/v1/reminders/candidates', { centerId, date });
  }
}
