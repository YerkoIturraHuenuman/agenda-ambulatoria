import { Json } from '@/shared/application/dto/json';

export abstract class NotificationsServicePort {
  abstract generate(centerId: string, appointments: Json[]): Promise<Json>;
  abstract list(filter: { centerId: string; date: string; status?: string; search?: string; page?: number; pageSize?: number }): Promise<Json>;
  abstract send(reminderId: number): Promise<Json>;
}
