import { Injectable } from '@nestjs/common';
import { Json } from '@/shared/application/dto/json';
import { SlotsServicePort } from '../../domain/ports/slotsService.port';
import { ListSlotsQuery } from '../dto/slots.dto';

@Injectable()
export class ListSlotsUseCase {
  constructor(private readonly slots: SlotsServicePort) {}
  execute(query: ListSlotsQuery): Promise<Json> {
    return this.slots.list(query);
  }
}
