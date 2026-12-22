import { Injectable } from '@nestjs/common';
import { Json } from '@/shared/application/dto/json';
import { SchedulingServicePort } from '../../domain/ports/schedulingService.port';
import { ChangeStatusBody } from '../dto/changeStatus.body';

@Injectable()
export class ChangeAppointmentStatusUseCase {
  constructor(private readonly schedule: SchedulingServicePort) {}

  execute(appointmentId: string, body: ChangeStatusBody): Promise<Json> {
    return this.schedule.changeStatus(appointmentId, { status: body.status });
  }
}
