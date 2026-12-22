'use client';

import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAppContext } from '@/hooks/use-app-context';
import { ApiError } from '@/services/http-client';
import { listSlots, getCandidates } from '../../../_services/slots/slots.service';
import { SLOT_UNAVAILABLE_STATUS } from '../../../_constants/slots.constants';
import { useOffers } from './use-offers';
import { useSlotFilters } from './use-slot-filters';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';
import { shortDate, time } from '@/utils/dates';
import { shortName } from '@/utils/users';
import { LOAD_MARGIN, NO_MATCHES, NO_OPEN, NO_RECOVERED } from '../../../_constants/slots-view.constants';

export function useSlotsPage() {
  const { centerId, centerName, users } = useAppContext();
  const router = useRouter();
  const queryClient = useQueryClient();
  const route = usePathname();
  const parameters = useSearchParams();
  const filters = useSlotFilters();
  const { filter, professionalId, date, hour, order } = filters;

  const parameter = Number(parameters.get('slot'));
  const slotId = Number.isInteger(parameter) && parameter > 0 ? parameter : null;
  const [lastSlotId, setLastSlotId] = useState<number | null>(null);
  useEffect(() => {
    if (slotId !== null) setLastSlotId(slotId);
  }, [slotId]);
  const viewSlotId = slotId ?? lastSlotId;

  const slots = useInfiniteQuery({
    queryKey: ['slots', centerId, filter, professionalId, date, hour, order],
    queryFn: ({ pageParam, signal }) => listSlots({ centerId: centerId!, status: filter, professionalId, date, hour, order, page: pageParam }, signal),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
    enabled: Boolean(centerId),
  });

  const candidates = useQuery({
    queryKey: ['slots', 'candidates', viewSlotId],
    queryFn: ({ signal }) => getCandidates(viewSlotId!, signal),
    enabled: viewSlotId !== null,
  });

  const unavailable = candidates.error instanceof ApiError && candidates.error.status === SLOT_UNAVAILABLE_STATUS;
  useEffect(() => {
    if (unavailable) void queryClient.invalidateQueries({ queryKey: ['slots', centerId] });
  }, [unavailable, centerId, queryClient]);

  const offers = useOffers(viewSlotId);
  const pages = slots.data?.pages ?? [];
  const loadedSlots = pages.flatMap((slotsChunk) => slotsChunk.items);
  const professionals = pages[0]?.professionals ?? [];
  const activeFilters = filters.activeFilters(professionals);

  const viewSlot = loadedSlots.find((slot) => slot.id === viewSlotId);
  const openSlot = candidates.data?.slot ?? viewSlot;
  const loadMoreRef = useInfiniteScroll({
    hasMore: Boolean(slots.hasNextPage),
    loading: slots.isFetchingNextPage,
    onLoadMore: () => void slots.fetchNextPage(),
    rootMargin: LOAD_MARGIN,
  });

  return {
    loadMoreRef,
    emptyState: activeFilters.length > 0 ? NO_MATCHES : filter === 'recovered' ? NO_RECOVERED : NO_OPEN,
    sheetTitle: openSlot ? `${openSlot.specialty.name} · ${time(openSlot.startsAt)}` : 'Cupo liberado',
    sheetDescription: openSlot ? [shortDate(openSlot.startsAt), `Box ${openSlot.room}`, centerName(openSlot.centerId)].filter(Boolean).join(' · ') : undefined,
    userName: (id: string | null) => (id ? shortName(users.find((staffMember) => staffMember.id === id)?.name ?? id) : ''),
    ...filters,
    slots: loadedSlots,
    total: pages[0]?.total ?? 0,
    professionals,
    activeFilters,
    hasFilters: activeFilters.length > 0,
    hasMore: Boolean(slots.hasNextPage),
    loadingMore: slots.isFetchingNextPage,
    loadMore: () => void slots.fetchNextPage(),
    viewSlot,
    centerName,
    loading: slots.isPending,
    error: slots.error,
    retry: () => void slots.refetch(),
    slotId,
    open: (id: number) => router.replace(`${route}?slot=${id}`, { scroll: false }),
    close: () => router.replace(route, { scroll: false }),
    offers,
    candidates: {
      data: candidates.data,
      loading: candidates.isPending && viewSlotId !== null,
      error: candidates.error,
      unavailable,
      retry: () => void candidates.refetch(),
    },
  };
}
