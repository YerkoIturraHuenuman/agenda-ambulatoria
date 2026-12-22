import { RECORDABLE_RESPONSES } from '../constants/offer.entity.constants';

export type OfferResponse = 'pending' | 'accepted' | 'rejected' | 'no_answer';
export type RecordableResponse = (typeof RECORDABLE_RESPONSES)[number];

export interface Offer {
  id: number;
  slotId: number;
  patientId: string;
  identifierType: number;
  waitlistId: number;
  order: number;
  reason: string;
  response: OfferResponse;
  offeredAt: Date;
  offeredBy: string;
  answeredAt: Date | null;
  answeredBy: string | null;
}

export type NewOffer = Pick<Offer, 'slotId' | 'patientId' | 'waitlistId' | 'order' | 'reason'>;

export type ResponseEffect = 'recover_slot' | 'pass_to_next';
