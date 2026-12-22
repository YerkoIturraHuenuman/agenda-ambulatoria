import { Injectable } from '@nestjs/common';
import { Json } from '@/shared/application/dto/json';
import { NotificationsServicePort } from '../../domain/ports/notificationsService.port';
import { ListRemindersQuery } from '../dto/reminders.dto';

@Injectable()
export class ManageRemindersUseCase {
  constructor(private readonly notifications: NotificationsServicePort) {}

  list(query: ListRemindersQuery): Promise<Json> {
    return this.notifications.list(query);
  }

  send(reminderId: number): Promise<Json> {
    return this.notifications.send(reminderId);
  }
}
