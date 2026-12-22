import { http } from '@/services/http-client';
import type { SlotCandidates, SlotListFilters, SlotsPage, RecordableResponse, Offer, RecordedResponse } from '../../_types/slots.types';
import { ALL_HOURS, ALL_PROFESSIONALS, SLOTS_PAGE_SIZE } from '../../_constants/slots.constants';

export const listSlots = (filters: SlotListFilters, signal?: AbortSignal) =>
  http<SlotsPage>('/slots', {
    query: {
      centerId: filters.centerId,
      status: filters.status === 'all' ? undefined : filters.status,
      professionalId: filters.professionalId !== ALL_PROFESSIONALS ? filters.professionalId : undefined,
      date: filters.date || undefined,
      hour: filters.date && filters.hour !== ALL_HOURS ? filters.hour : undefined,
      order: filters.order,
      page: filters.page,
      pageSize: SLOTS_PAGE_SIZE,
    },
    signal,
  });

export const getCandidates = (slotId: number, signal?: AbortSignal) =>
  http<SlotCandidates>(`/slots/${slotId}/candidates`, { query: { limit: 10 }, signal });

export const listOffers = (slotId: number, signal?: AbortSignal) => http<Offer[]>(`/slots/${slotId}/offers`, { signal });

export const offerSlot = (slotId: number, token?: string | null) => http<Offer>(`/slots/${slotId}/offers`, { method: 'POST', token });

export const recordResponse = (offerId: number, response: RecordableResponse, token?: string | null) =>
  http<RecordedResponse>(`/offers/${offerId}/response`, { method: 'POST', body: { response }, token });
