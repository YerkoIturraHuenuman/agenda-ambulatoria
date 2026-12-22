import { Inject, Injectable } from '@nestjs/common';
import { Json } from '@/shared/application/dto/json';
import { SCHEDULING_CLIENT } from '@/shared/infrastructure/constants/http.module.constants';
import { UpstreamClient } from '@/shared/infrastructure/http/upstreamClient';
import { SlotsListFilter, SlotsServicePort } from '../../domain/ports/slotsService.port';

@Injectable()
export class SlotsHttpService extends SlotsServicePort {
  constructor(@Inject(SCHEDULING_CLIENT) private readonly schedule: UpstreamClient) {
    super();
  }

  list(filter: SlotsListFilter): Promise<Json> {
    return this.schedule.get<Json>('/api/v1/slots', filter);
  }

  candidates(slotId: number, limit?: number): Promise<Json> {
    return this.schedule.get<Json>(`/api/v1/slots/${slotId}/candidates`, { limit });
  }

  offer(slotId: number): Promise<Json> {
    return this.schedule.post<Json>(`/api/v1/slots/${slotId}/offers`);
  }

  offersHistory(slotId: number): Promise<Json[]> {
    return this.schedule.get<Json[]>(`/api/v1/slots/${slotId}/offers`);
  }

  recordResponse(offerId: number, data: { response: string }): Promise<Json> {
    return this.schedule.post<Json>(`/api/v1/offers/${offerId}/response`, data);
  }
}
