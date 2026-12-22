import { Injectable } from '@nestjs/common';
import { PageDto } from '@/shared/application/dto/page.dto';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { ReadSlotsPort } from '../../domain/ports/readSlots.port';
import { toSlotDto, SlotDto } from '../dto/slot.dto';
import { ListSlotsQuery } from '../dto/listSlots.query';
import { SlotFilterMapper } from '../mappers/slotFilter.mapper';

export interface SlotsPageDto extends PageDto<SlotDto> {
  professionals: Array<{ id: string; name: string }>;
}

@Injectable()
export class ListSlotsUseCase {
  constructor(
    private readonly slots: ReadSlotsPort,
    private readonly clock: ClockPort,
  ) {}

  async execute(query: ListSlotsQuery): Promise<SlotsPageDto> {
    const now = this.clock.now();
    const filter = SlotFilterMapper.toModel(query, now);
    const [{ items, total }, professionals] = await Promise.all([this.slots.list(filter), this.slots.professionals(filter.centerId)]);
    return { items: items.map((slot) => toSlotDto(slot, now)), total, page: filter.page, pageSize: filter.pageSize, professionals };
  }
}
