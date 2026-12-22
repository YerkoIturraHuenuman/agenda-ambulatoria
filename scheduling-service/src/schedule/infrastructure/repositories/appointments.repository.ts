import { Injectable } from '@nestjs/common';
import { DbService } from '@/shared/infrastructure/database/prisma/db.service';
import { Appointment, AppointmentStatus } from '../../domain/entities/appointment.entity';
import { InvalidTransitionError } from '../../domain/errors/invalidTransition.error';
import { AppointmentsRepositoryPort } from '../../domain/ports/appointmentsRepository.port';

@Injectable()
export class AppointmentsRepository extends AppointmentsRepositoryPort {
  constructor(private readonly db: DbService) {
    super();
  }

  async getForUpdate(appointmentId: string): Promise<Appointment | null> {
    const row = await this.db.client.appointment.findUnique({ where: { id: appointmentId } });
    return row
      ? new Appointment(row.id, row.centerId, row.professionalId, row.room, row.specialtyCode, row.patientId, row.startsAt, row.durationMin, row.status as AppointmentStatus)
      : null;
  }

  async saveTransition(appointment: Appointment, from: AppointmentStatus, userId: string, at: Date): Promise<void> {
    const { count } = await this.db.client.appointment.updateMany({
      where: { id: appointment.id, status: from },
      data: { status: appointment.status, updatedAt: at },
    });
    if (count === 0) throw new InvalidTransitionError(appointment.id, from, appointment.status, []);
    await this.db.client.appointmentTransition.create({
      data: { appointmentId: appointment.id, from, to: appointment.status, userId, at },
    });
  }

  async findAppointmentOverlaps(patientId: string, startsAt: Date, endsAt: Date): Promise<string | null> {
    const row = await this.db.client.appointment.findFirst({
      where: { patientId, status: { not: 'cancelled' }, startsAt: { lt: endsAt }, endsAt: { gt: startsAt } },
      orderBy: { startsAt: 'asc' },
      select: { id: true },
    });
    return row?.id ?? null;
  }

  async createFromSlot(recovery: Parameters<AppointmentsRepositoryPort['createFromSlot']>[0]): Promise<string> {
    const row = await this.db.client.appointment.create({
      data: {
        centerId: recovery.centerId,
        professionalId: recovery.professionalId,
        room: recovery.room,
        specialtyCode: recovery.specialtyCode,
        consultationTypeCode: recovery.consultationTypeCode,
        patientId: recovery.patientId,
        identifierType: recovery.identifierType,
        startsAt: recovery.startsAt,
        durationMin: recovery.durationMin,
        status: 'confirmed',
        origin: 'recovered_slot',
      },
      select: { id: true },
    });
    return row.id;
  }
}
