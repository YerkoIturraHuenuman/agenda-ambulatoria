import type { Slot } from '../_types/slots.types';

export type SlotSituation = 'offerable' | 'in_progress' | 'recovered' | 'expired';

export const slotSituation = (slot: Slot): SlotSituation => {
  if (slot.status === 'recovered') return 'recovered';
  if (!slot.active) return 'expired';
  return slot.offers.pending ? 'in_progress' : 'offerable';
};

export const isOpenSituation = (situation: SlotSituation): boolean => situation === 'offerable' || situation === 'in_progress';

export const offersText = (total: number): string => (total === 0 ? 'Sin ofertas aún' : total === 1 ? '1 oferta' : `${total} ofertas`);
