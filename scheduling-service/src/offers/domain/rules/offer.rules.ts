import { RecordableResponse, ResponseEffect } from '../entities/offer.entity';

export abstract class OfferRules {
  static responseEffect(response: RecordableResponse): ResponseEffect {
    return response === 'accepted' ? 'recover_slot' : 'pass_to_next';
  }
}
