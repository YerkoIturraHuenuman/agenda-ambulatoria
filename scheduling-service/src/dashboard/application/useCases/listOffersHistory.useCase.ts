import { Injectable } from '@nestjs/common';
import { PageDto } from '@/shared/application/dto/page.dto';
import { toLocalIso } from '@/shared/application/dto/localTime';
import { DashboardQueryPort } from '../../domain/ports/dashboardQuery.port';
import { OffersHistoryQuery, OfferHistoryDto } from '../dto/dashboard.dto';
import { DashboardFilterMapper } from '../mappers/dashboardFilter.mapper';

@Injectable()
export class ListOffersHistoryUseCase {
  constructor(private readonly dashboard: DashboardQueryPort) {}

  async execute(query: OffersHistoryQuery): Promise<PageDto<OfferHistoryDto>> {
    const { page, pageSize, ...period } = DashboardFilterMapper.toOffersFilter(query);
    const { items, total } = await this.dashboard.offersHistory(period, pageSize, (page - 1) * pageSize);
    return {
      items: items.map((offer) => ({
        ...offer,
        offeredAt: toLocalIso(offer.offeredAt),
        answeredAt: offer.answeredAt && toLocalIso(offer.answeredAt),
        slot: { ...offer.slot, startsAt: toLocalIso(offer.slot.startsAt) },
      })),
      total,
      page,
      pageSize,
    };
  }
}
