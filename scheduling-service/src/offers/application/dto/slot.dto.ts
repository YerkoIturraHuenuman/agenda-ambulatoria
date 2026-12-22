import { OfferSlot } from '../../domain/entities/offerSlot.entity';
import { OfferSlotRules } from '../../domain/rules/offerSlot.rules';
import { toLocalIso } from '@/shared/application/dto/localTime';

export interface SlotDto {
  id: number;
  appointmentId: string;
  centerId: string;
  professional: { id: string; name: string };
  room: string;
  specialty: { code: number; name: string };
  startsAt: string;
  endsAt: string;
  status: 'open' | 'recovered';
  active: boolean;
  releasedAt: string;
  offers: { total: number; pending: { id: number; patientId: string } | null };
}

export function toSlotDto(slot: OfferSlot, now: Date): SlotDto {
  return {
    id: slot.id,
    appointmentId: slot.appointmentId,
    centerId: slot.centerId,
    professional: { id: slot.professionalId, name: slot.professionalName },
    room: slot.room,
    specialty: { code: slot.specialtyCode, name: slot.specialtyName },
    startsAt: toLocalIso(slot.startsAt),
    endsAt: toLocalIso(slot.endsAt),
    status: slot.status,
    active: OfferSlotRules.isOfferable(slot, now),
    releasedAt: toLocalIso(slot.releasedAt),
    offers: { total: slot.offersTotal, pending: slot.pendingOffer },
  };
}
