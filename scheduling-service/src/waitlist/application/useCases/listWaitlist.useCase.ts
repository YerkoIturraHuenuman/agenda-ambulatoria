import { Injectable } from '@nestjs/common';
import { PageDto } from '@/shared/application/dto/page.dto';
import { WaitlistEntry } from '../../domain/entities/waitlistEntry';
import { WaitlistRepositoryPort } from '../../domain/ports/waitlistRepository.port';
import { ListWaitlistQuery } from '../dto/listWaitlist.dto';
import { WaitlistFilterMapper } from '../mappers/waitlistFilter.mapper';

@Injectable()
export class ListWaitlistUseCase {
  constructor(private readonly waitlist: WaitlistRepositoryPort) {}

  async execute(query: ListWaitlistQuery): Promise<PageDto<WaitlistEntry>> {
    const { page, pageSize, ...filter } = WaitlistFilterMapper.toModel(query);
    const { items, total } = await this.waitlist.list(filter, pageSize, (page - 1) * pageSize);
    return { items, total, page, pageSize };
  }
}
