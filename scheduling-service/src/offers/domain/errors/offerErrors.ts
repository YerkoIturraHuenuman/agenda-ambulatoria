import { RESPONSE_LABEL } from '../constants/offerResponseLabels.constants';

export class OfferNotFoundError extends Error {
  readonly kind = 'not_found' as const;
  readonly code = 'OFFER_NOT_FOUND';
  constructor(offerId: number) {
    super(`No existe la oferta ${offerId}.`);
  }
}

export class OfferAlreadyAnsweredError extends Error {
  readonly kind = 'conflict' as const;
  readonly code = 'OFFER_ALREADY_ANSWERED';
  constructor(offerId: number, response: string) {
    super(`La oferta ${offerId} ya tiene respuesta ("${RESPONSE_LABEL[response] ?? response}") y el historial no se modifica.`);
  }
}

export class PendingOfferError extends Error {
  readonly kind = 'conflict' as const;
  readonly code = 'EXISTING_PENDING_OFFER';
  constructor(slotId: number, patientId: string) {
    super(`El cupo ${slotId} ya está ofrecido a ${patientId}: registra su respuesta antes de ofrecerlo a otra persona.`);
  }
}

export class NoCandidatesError extends Error {
  readonly kind = 'conflict' as const;
  readonly code = 'NO_CANDIDATES';
  constructor(slotId: number) {
    super(`No quedan personas en la lista de espera a quienes ofrecer el cupo ${slotId}.`);
  }
}
