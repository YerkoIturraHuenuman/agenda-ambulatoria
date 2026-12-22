import { Injectable } from '@nestjs/common';
import { toLocalIso } from '@/shared/application/dto/localTime';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { UnitOfWorkPort } from '@/shared/application/ports/unitOfWork.port';
import { AttendanceBeforeDayError } from '../../domain/errors/attendanceBeforeDay.error';
import { AppointmentNotFoundError } from '../../domain/errors/appointmentNotFound.error';
import { NoShowBeforeStartError } from '../../domain/errors/noShowBeforeStart.error';
import { AppointmentsRepositoryPort } from '../../domain/ports/appointmentsRepository.port';
import { SlotsRepositoryPort } from '../../domain/ports/slotsRepository.port';
import { AttendanceRules } from '../../domain/rules/attendance.rules';
import { AppointmentRules } from '../../domain/rules/appointment.rules';
import { SlotRules } from '../../domain/rules/slot.rules';
import { ChangeStatusBody, StatusChangeDto } from '../dto/changeStatus.dto';
import { StatusChangeMapper } from '../mappers/statusChange.mapper';

@Injectable()
export class ChangeAppointmentStatusUseCase {
  constructor(
    private readonly appointments: AppointmentsRepositoryPort,
    private readonly slots: SlotsRepositoryPort,
    private readonly unitOfWork: UnitOfWorkPort,
    private readonly clock: ClockPort,
  ) {}

  async execute(appointmentId: string, body: ChangeStatusBody, userId: string): Promise<StatusChangeDto> {
    const statusChange = StatusChangeMapper.toModel(body);
    return this.unitOfWork.run(async () => {
      const current = await this.appointments.getForUpdate(appointmentId);
      if (!current) throw new AppointmentNotFoundError(appointmentId);

      const now = this.clock.now();
      if (statusChange.to === 'no_show' && now.getTime() < current.startsAt.getTime()) {
        throw new NoShowBeforeStartError(current.id, toLocalIso(current.startsAt).slice(11, 16));
      }
      const registersAttendance = statusChange.to === 'arrived' || statusChange.to === 'attended';
      if (registersAttendance && !AttendanceRules.isAppointmentDayReached(current.startsAt, now)) {
        throw new AttendanceBeforeDayError(current.id, toLocalIso(current.startsAt).slice(0, 10));
      }
      const { appointment, releasesSlot } = AppointmentRules.transition(current, statusChange.to, now);
      await this.appointments.saveTransition(appointment, current.status, userId, now);

      const slot = releasesSlot ? await this.slots.create(SlotRules.fromAppointment(appointment), now, userId) : null;

      return {
        appointment: {
          id: appointment.id,
          previousStatus: current.status,
          status: appointment.status,
          startsAt: toLocalIso(appointment.startsAt),
        },
        releasedSlot: slot && {
          id: slot.id,
          appointmentId: slot.appointmentId,
          centerId: slot.centerId,
          specialtyCode: slot.specialtyCode,
          startsAt: toLocalIso(slot.startsAt),
          endsAt: toLocalIso(slot.endsAt),
          status: slot.status,
        },
      };
    });
  }
}
