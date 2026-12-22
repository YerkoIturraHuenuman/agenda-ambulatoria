import { Slot, NewSlot } from '../entities/slot.entity';

export abstract class SlotsRepositoryPort {
  abstract getForUpdate(slotId: number): Promise<Slot | null>;
  abstract markRecovered(slotId: number, appointmentId: string, at: Date): Promise<void>;
  abstract create(slot: NewSlot, releasedAt: Date, releasedBy: string): Promise<Slot>;
}
