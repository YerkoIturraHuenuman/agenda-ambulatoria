import { Json } from '@/shared/application/dto/json';

export type SlotsListFilter = {
  centerId: string;
  status?: string;
  professionalId?: string;
  date?: string;
  hour?: number;
  order?: string;
  page?: number;
  pageSize?: number;
};

export abstract class SlotsServicePort {
  abstract list(filter: SlotsListFilter): Promise<Json>;
  abstract candidates(slotId: number, limit?: number): Promise<Json>;
  abstract offer(slotId: number): Promise<Json>;
  abstract offersHistory(slotId: number): Promise<Json[]>;
  abstract recordResponse(offerId: number, data: { response: string }): Promise<Json>;
}
