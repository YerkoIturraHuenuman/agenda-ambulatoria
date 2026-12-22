import { OfferSlot } from './offerSlot.entity';

export interface SlotFilter {
  centerId: string;
  status?: 'open' | 'recovered';
  professionalId?: string;
  startsFrom?: Date;
  startsBefore?: Date;
  order: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface SlotsPage {
  items: OfferSlot[];
  total: number;
}

export interface SlotProfessional {
  id: string;
  name: string;
}
