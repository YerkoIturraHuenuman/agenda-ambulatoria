import { Injectable } from '@nestjs/common';
import { Json } from '@/shared/application/dto/json';
import { SlotsServicePort } from '../../domain/ports/slotsService.port';
import { RecordResponseBody } from '../dto/slots.dto';

@Injectable()
export class ManageOffersUseCase {
  constructor(private readonly slots: SlotsServicePort) {}

  offer(slotId: number): Promise<Json> {
    return this.slots.offer(slotId);
  }

  recordResponse(offerId: number, body: RecordResponseBody): Promise<Json> {
    return this.slots.recordResponse(offerId, { response: body.response });
  }

  history(slotId: number): Promise<Json[]> {
    return this.slots.offersHistory(slotId);
  }
}
