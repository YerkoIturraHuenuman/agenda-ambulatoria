import { Inject, Injectable } from '@nestjs/common';
import { Json } from '@/shared/application/dto/json';
import { NOTIFICATIONS_CLIENT } from '@/shared/infrastructure/constants/http.module.constants';
import { UpstreamClient } from '@/shared/infrastructure/http/upstreamClient';
import { NotificationsServicePort } from '../../domain/ports/notificationsService.port';

@Injectable()
export class NotificationsHttpService extends NotificationsServicePort {
  constructor(@Inject(NOTIFICATIONS_CLIENT) private readonly notifications: UpstreamClient) {
    super();
  }
  generate(centerId: string, appointments: Json[]): Promise<Json> {
    return this.notifications.post<Json>('/api/v1/reminders/generate', { centerId, appointments });
  }
  list(filter: { centerId: string; date: string; status?: string; search?: string; page?: number; pageSize?: number }): Promise<Json> {
    return this.notifications.get<Json>('/api/v1/reminders', { ...filter });
  }
  send(reminderId: number): Promise<Json> {
    return this.notifications.post<Json>(`/api/v1/reminders/${reminderId}/send`);
  }
}
