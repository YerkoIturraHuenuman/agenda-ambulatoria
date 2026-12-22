import type { Tone } from '../utils/statuses';
import type { OfferResponse } from '../utils/offer-responses';

export const RESPONSE_LABEL: Record<OfferResponse, string> = {
  pending: 'Esperando respuesta',
  accepted: 'Aceptó',
  rejected: 'Rechazó',
  no_answer: 'No contestó',
};

export const RESPONSE_TONE: Record<OfferResponse, Tone> = {
  pending: 'info',
  accepted: 'ok',
  rejected: 'warn',
  no_answer: 'neutral',
};
