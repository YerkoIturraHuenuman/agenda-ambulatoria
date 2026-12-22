import { Injectable } from '@nestjs/common';
import { Json } from '@/shared/application/dto/json';
import { SlotsServicePort } from '../../domain/ports/slotsService.port';

@Injectable()
export class GetCandidatesUseCase {
  constructor(private readonly slots: SlotsServicePort) {}

  execute(slotId: number, limit?: number): Promise<Json> {
    return this.slots.candidates(slotId, limit);
  }
}
