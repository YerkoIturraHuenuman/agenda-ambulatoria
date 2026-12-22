import { Json } from '@/shared/application/dto/json';

export abstract class AppointmentsToRemindPort {
  abstract candidates(centerId: string, date: string): Promise<Json[]>;
}
