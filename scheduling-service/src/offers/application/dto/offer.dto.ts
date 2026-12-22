import { IsIn } from 'class-validator';
import { toLocalIso } from '@/shared/application/dto/localTime';
import { Offer, OfferResponse, RecordableResponse } from '../../domain/entities/offer.entity';
import { RECORDABLE_RESPONSES } from '../../domain/constants/offer.entity.constants';
import { SlotDto } from './slot.dto';

export class RecordResponseBody {
  @IsIn(RECORDABLE_RESPONSES as unknown as string[], {
    message: `respuesta debe ser una de: ${RECORDABLE_RESPONSES.join(', ')}`,
  })
  response: RecordableResponse;
}

export interface OfferDto {
  id: number;
  slotId: number;
  order: number;
  patientId: string;
  reason: string;
  response: OfferResponse;
  offeredAt: string;
  offeredBy: string;
  answeredAt: string | null;
  answeredBy: string | null;
}

export function toOfferDto(offer: Offer): OfferDto {
  return {
    id: offer.id,
    slotId: offer.slotId,
    order: offer.order,
    patientId: offer.patientId,
    reason: offer.reason,
    response: offer.response,
    offeredAt: toLocalIso(offer.offeredAt),
    offeredBy: offer.offeredBy,
    answeredAt: offer.answeredAt && toLocalIso(offer.answeredAt),
    answeredBy: offer.answeredBy,
  };
}

export interface RecordedResponseDto {
  offer: OfferDto;
  nextOffer: OfferDto | null;
  noMoreCandidates: boolean;
  createdAppointment: { id: string } | null;
  slot: SlotDto;
}
