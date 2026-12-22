import { OfferAnswer } from '../../domain/entities/offerAnswer.entity';
import { RecordResponseBody } from '../dto/offer.dto';

export abstract class OfferAnswerMapper {
  static toModel(body: RecordResponseBody): OfferAnswer {
    return { response: body.response };
  }
}
