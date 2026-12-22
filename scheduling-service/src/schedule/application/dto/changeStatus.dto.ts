import { IsIn } from 'class-validator';
import { AppointmentStatus } from '../../domain/entities/appointment.entity';
import { APPOINTMENT_STATUSES } from '../../domain/constants/appointment.entity.constants';

export class ChangeStatusBody {
  @IsIn(APPOINTMENT_STATUSES as unknown as string[], { message: `estado debe ser uno de: ${APPOINTMENT_STATUSES.join(', ')}` })
  status: AppointmentStatus;
}

export interface ReleasedSlotDto {
  id: number;
  appointmentId: string;
  centerId: string;
  specialtyCode: number;
  startsAt: string;
  endsAt: string;
  status: 'open' | 'recovered';
}

export interface StatusChangeDto {
  appointment: { id: string; previousStatus: AppointmentStatus; status: AppointmentStatus; startsAt: string };
  releasedSlot: ReleasedSlotDto | null;
}
