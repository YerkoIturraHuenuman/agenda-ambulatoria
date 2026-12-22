export type SlotStatus = 'open' | 'recovered';

export interface Slot {
  id: number;
  appointmentId: string;
  centerId: string;
  professionalId: string;
  room: string;
  specialtyCode: number;
  startsAt: Date;
  endsAt: Date;
  status: SlotStatus;
  releasedAt: Date;
  releasedBy: string;
}

export type NewSlot = Pick<Slot, 'appointmentId' | 'centerId' | 'professionalId' | 'room' | 'specialtyCode' | 'startsAt' | 'endsAt'>;
