import { Injectable } from '@nestjs/common';
import { DbService } from '@/shared/infrastructure/database/prisma/db.service';
import type { Reminder as ReminderRow } from '@/shared/infrastructure/database/prisma/generated/client';
import { ReminderStatus, NewReminder, Reminder } from '../../domain/entities/reminder.entity';
import { RemindersRepositoryPort } from '../../domain/ports/remindersRepository.port';

const toIsoDate = (date: Date): string => date.toISOString().slice(0, 10);
const toDbDate = (date: string): Date => new Date(`${date}T00:00:00Z`);

const toReminder = (row: ReminderRow): Reminder => ({
  id: Number(row.id),
  appointmentId: row.appointmentId,
  patientId: row.patientId,
  identifierType: row.identifierType,
  centerId: row.centerId,
  appointmentDate: toIsoDate(row.appointmentDate),
  appointmentStartsAt: row.appointmentStartsAt,
  professional: row.professional,
  specialty: row.specialty,
  room: row.room,
  noShows90d: row.noShows90d,
  noShowRisk: row.noShowRisk,
  status: row.status as ReminderStatus,
  channel: row.channel,
  deliveryReference: row.deliveryReference,
  createdAt: row.createdAt,
  sentAt: row.sentAt,
  sentBy: row.sentBy,
});

const toRow = (row: NewReminder, createdAt: Date) => ({
  appointmentId: row.appointmentId,
  patientId: row.patientId,
  identifierType: row.identifierType,
  centerId: row.centerId,
  appointmentDate: toDbDate(row.appointmentDate),
  appointmentStartsAt: row.appointmentStartsAt,
  professional: row.professional,
  specialty: row.specialty,
  room: row.room,
  noShows90d: row.noShows90d,
  noShowRisk: row.noShowRisk,
  createdAt,
});

@Injectable()
export class RemindersRepository extends RemindersRepositoryPort {
  constructor(private readonly db: DbService) {
    super();
  }

  async upsertBatch(batch: NewReminder[], createdAt: Date) {
    return this.db.inTransaction(async (transaction) => {
      const existing = new Map(
        (
          await transaction.reminder.findMany({
            where: { appointmentId: { in: batch.map((row) => row.appointmentId) } },
            select: { appointmentId: true, status: true },
          })
        ).map((row) => [row.appointmentId, row.status]),
      );

      const toCreate = batch.filter((row) => !existing.has(row.appointmentId));
      const { count: created } = await transaction.reminder.createMany({
        data: toCreate.map((row) => toRow(row, createdAt)),
        skipDuplicates: true,
      });

      const pending = batch.filter((row) => existing.get(row.appointmentId) === 'pending');
      for (const row of pending) {
        await transaction.reminder.updateMany({
          where: { appointmentId: row.appointmentId, status: 'pending' },
          data: {
            noShows90d: row.noShows90d,
            noShowRisk: row.noShowRisk,
            appointmentStartsAt: row.appointmentStartsAt,
            appointmentDate: toDbDate(row.appointmentDate),
            professional: row.professional,
            specialty: row.specialty,
            room: row.room,
          },
        });
      }
      const skippedBySent = batch.length - toCreate.length - pending.length;
      return { created, updated: pending.length, skippedBySent };
    });
  }

  async list(
    filter: { centerId: string; date: string; status?: ReminderStatus; search?: string },
    limit: number,
    offset: number,
  ) {
    const base = { centerId: filter.centerId, appointmentDate: toDbDate(filter.date), ...(filter.status && { status: filter.status }) };
    const search = filter.search?.trim();
    const contains = (text: string) => ({ contains: text, mode: 'insensitive' as const });
    const where = search
      ? {
          ...base,
          OR: [
            { patientId: contains(search) },
            { appointmentId: contains(search) },
            { professional: contains(search) },
            { specialty: contains(search) },
            { room: contains(search) },
          ],
        }
      : base;
    const orderBy = [{ noShows90d: 'desc' as const }, { appointmentStartsAt: 'asc' as const }, { appointmentId: 'asc' as const }];
    const client = this.db.client;
    const [rows, total, ranking] = await Promise.all([
      client.reminder.findMany({ where, orderBy, take: limit, skip: offset }),
      client.reminder.count({ where }),
      search ? client.reminder.findMany({ where: base, orderBy, select: { id: true } }) : Promise.resolve(null),
    ]);
    const positions = ranking && new Map(ranking.map((row, index) => [row.id, index + 1]));
    return { total, items: rows.map((row, index) => ({ ...toReminder(row), position: positions?.get(row.id) ?? offset + index + 1 })) };
  }

  async getForUpdate(id: number): Promise<Reminder | null> {
    const row = await this.db.client.reminder.findUnique({ where: { id } });
    return row ? toReminder(row) : null;
  }

  async markSent(id: number, channel: string, reference: string, at: Date, sentBy: string): Promise<Reminder> {
    const row = await this.db.client.reminder.update({
      where: { id },
      data: { status: 'sent', channel, deliveryReference: reference, sentAt: at, sentBy: sentBy },
    });
    return toReminder(row);
  }
}
