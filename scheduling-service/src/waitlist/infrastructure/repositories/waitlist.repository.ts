import { Injectable } from '@nestjs/common';
import { toLocalDate } from '@/shared/application/dto/localTime';
import { DbService } from '@/shared/infrastructure/database/prisma/db.service';
import type { Waitlist as WaitlistRow, Prisma } from '@/shared/infrastructure/database/prisma/generated/client';
import { WaitlistEntry } from '../../domain/entities/waitlistEntry';
import { CandidatesCriteria, WaitlistRepositoryPort } from '../../domain/ports/waitlistRepository.port';
import { ORDER } from '../constants/waitlist.repository.constants';

const toWaitlistEntry = (row: WaitlistRow): WaitlistEntry => ({
  id: Number(row.id),
  patientId: row.patientId,
  identifierType: row.identifierType,
  specialtyCode: row.specialtyCode,
  centerId: row.centerId,
  priority: row.priority as WaitlistEntry['priority'],
  entryDate: toLocalDate(row.entryDate),
});

interface AppointmentInConflict {
  appointmentId: string;
  appointmentStartsAt: Date;
}

@Injectable()
export class WaitlistRepository extends WaitlistRepositoryPort {
  constructor(private readonly db: DbService) {
    super();
  }

  private async conflicts(criteria: CandidatesCriteria): Promise<Map<string, AppointmentInConflict>> {
    const appointments = await this.db.client.appointment.findMany({
      where: { status: { not: 'cancelled' }, startsAt: { lt: criteria.endsAt }, endsAt: { gt: criteria.startsAt } },
      select: { id: true, patientId: true, startsAt: true },
      orderBy: { startsAt: 'asc' },
    });
    const byPatient = new Map<string, AppointmentInConflict>();
    for (const appointment of appointments) {
      if (!byPatient.has(appointment.patientId)) byPatient.set(appointment.patientId, { appointmentId: appointment.id, appointmentStartsAt: appointment.startsAt });
    }
    return byPatient;
  }

  private base(criteria: CandidatesCriteria): Prisma.WaitlistWhereInput {
    return { centerId: criteria.centerId, specialtyCode: criteria.specialtyCode, status: 'active' };
  }

  async findCandidates(criteria: CandidatesCriteria, limit: number): Promise<WaitlistEntry[]> {
    const conflicts = await this.conflicts(criteria);
    const rows = await this.db.client.waitlist.findMany({
      where: { ...this.base(criteria), patientId: { notIn: [...criteria.excludePatientIds, ...conflicts.keys()] } },
      orderBy: ORDER,
      take: limit,
    });
    return rows.map(toWaitlistEntry);
  }

  async countEligible(criteria: CandidatesCriteria): Promise<number> {
    const conflicts = await this.conflicts(criteria);
    return this.db.client.waitlist.count({
      where: { ...this.base(criteria), patientId: { notIn: [...criteria.excludePatientIds, ...conflicts.keys()] } },
    });
  }

  async findSkippedByConflict(criteria: CandidatesCriteria, limit: number) {
    const conflicts = await this.conflicts(criteria);
    if (conflicts.size === 0) return [];
    const rows = await this.db.client.waitlist.findMany({
      where: {
        ...this.base(criteria),
        patientId: { in: [...conflicts.keys()], notIn: criteria.excludePatientIds },
      },
      orderBy: ORDER,
      take: limit,
    });
    return rows.map((row) => ({ ...toWaitlistEntry(row), ...conflicts.get(row.patientId)! }));
  }

  async list(
    filter: { centerId: string; specialtyCode?: number },
    limit: number,
    offset: number,
  ): Promise<{ items: WaitlistEntry[]; total: number }> {
    const where: Prisma.WaitlistWhereInput = {
      centerId: filter.centerId,
      status: 'active',
      ...(filter.specialtyCode && { specialtyCode: filter.specialtyCode }),
    };
    const [rows, total] = await Promise.all([
      this.db.client.waitlist.findMany({
        where,
        orderBy: [{ specialtyCode: 'asc' }, ...ORDER],
        take: limit,
        skip: offset,
      }),
      this.db.client.waitlist.count({ where }),
    ]);
    return { items: rows.map(toWaitlistEntry), total };
  }

  async markAssigned(patientId: string, centerId: string, specialtyCode: number): Promise<void> {
    await this.db.client.waitlist.updateMany({
      where: { patientId, centerId, specialtyCode, status: 'active' },
      data: { status: 'assigned' },
    });
  }
}
