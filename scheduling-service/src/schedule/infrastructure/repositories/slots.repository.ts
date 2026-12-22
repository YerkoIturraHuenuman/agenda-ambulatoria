import { Injectable } from '@nestjs/common';
import { DbService } from '@/shared/infrastructure/database/prisma/db.service';
import type { Slot as SlotRow } from '@/shared/infrastructure/database/prisma/generated/client';
import { Slot, NewSlot } from '../../domain/entities/slot.entity';
import { SlotsRepositoryPort } from '../../domain/ports/slotsRepository.port';

const toSlot = (row: SlotRow): Slot => ({
  id: Number(row.id),
  appointmentId: row.appointmentId,
  centerId: row.centerId,
  professionalId: row.professionalId,
  room: row.room,
  specialtyCode: row.specialtyCode,
  startsAt: row.startsAt,
  endsAt: row.endsAt,
  status: row.status as Slot['status'],
  releasedAt: row.releasedAt,
  releasedBy: row.releasedBy,
});

@Injectable()
export class SlotsRepository extends SlotsRepositoryPort {
  constructor(private readonly db: DbService) {
    super();
  }

  async getForUpdate(slotId: number): Promise<Slot | null> {
    const row = await this.db.client.slot.findUnique({ where: { id: BigInt(slotId) } });
    return row ? toSlot(row) : null;
  }

  async markRecovered(slotId: number, appointmentId: string, at: Date): Promise<void> {
    await this.db.client.slot.update({
      where: { id: BigInt(slotId) },
      data: { status: 'recovered', recoveredAppointmentId: appointmentId, recoveredAt: at },
    });
  }

  async create(slot: NewSlot, releasedAt: Date, releasedBy: string): Promise<Slot> {
    const row = await this.db.client.slot.create({
      data: {
        appointmentId: slot.appointmentId,
        centerId: slot.centerId,
        professionalId: slot.professionalId,
        room: slot.room,
        specialtyCode: slot.specialtyCode,
        startsAt: slot.startsAt,
        endsAt: slot.endsAt,
        releasedAt,
        releasedBy,
      },
    });
    return toSlot(row);
  }
}
