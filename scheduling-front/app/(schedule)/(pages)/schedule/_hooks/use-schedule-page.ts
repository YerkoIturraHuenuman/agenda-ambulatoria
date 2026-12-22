'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useAppContext } from '@/hooks/use-app-context';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';
import { shiftDays } from '@/utils/dates';
import { professionalName } from '@/utils/professionals';
import { getSchedule } from '../../../_services/schedule/schedule.service';
import { normalizeCountByStatus, timedRooms } from '../../../_utils/schedule';
import { ALL_HOURS, ALL_PROFESSIONALS, EMPTY_DAY, EMPTY_FILTERED, LOAD_MARGIN, PAGE_SIZE } from '../../../_constants/schedule.constants';
import { useChangeStatus } from './use-change-status';
import { useScheduleFilters } from './use-schedule-filters';

export function useSchedulePage() {
  const { centerId, centerName, today } = useAppContext();
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const filters = useScheduleFilters();
  const { professionalId, status, riskOnly, hour } = filters;

  const statusChange = useChangeStatus();
  const date = chosenDate ?? today ?? '';

  const consultation = useInfiniteQuery({
    queryKey: ['schedule', centerId, date, professionalId, status, riskOnly, hour, PAGE_SIZE],
    queryFn: ({ pageParam, signal }) =>
      getSchedule(
        {
          date,
          centerId: centerId!,
          ...(professionalId !== ALL_PROFESSIONALS ? { professionalId } : {}),
          ...(status ? { status } : {}),
          ...(riskOnly ? { riskOnly } : {}),
          ...(hour !== ALL_HOURS ? { hour } : {}),
          ...(pageParam ? { cursor: pageParam } : {}),
          limit: PAGE_SIZE,
        },
        signal,
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(centerId && date),
  });

  const pages = consultation.data?.pages ?? [];
  const firstPage = pages[0];
  const rooms = pages.flatMap((page) => page.rooms);
  const professionals = firstPage?.professionals ?? [];
  const activeFilters = filters.activeFilters(professionals);

  const loadMoreRef = useInfiniteScroll({
    hasMore: Boolean(consultation.hasNextPage),
    loading: consultation.isFetchingNextPage,
    onLoadMore: () => void consultation.fetchNextPage(),
    rootMargin: LOAD_MARGIN,
    waitForScroll: true,
  });

  return {
    loadMoreRef,
    emptyState: activeFilters.length === 0 ? EMPTY_DAY : EMPTY_FILTERED,
    date,
    isToday: date === today,
    goTo: (nextDate: string) => nextDate && setChosenDate(nextDate),
    previous: () => setChosenDate(shiftDays(date, -1)),
    next: () => setChosenDate(shiftDays(date, 1)),
    today: () => setChosenDate(null),
    ...filters,
    professionalOptions: [
      { value: ALL_PROFESSIONALS, label: 'Todos los profesionales' },
      ...professionals.map((professional) => ({ value: professional.id, label: professionalName(professional.name) })),
    ],
    count: normalizeCountByStatus(firstPage?.summary.byStatus),
    professionalTotal: firstPage?.summary.total ?? 0,
    rooms: timedRooms(rooms, statusChange.nowMs),
    centerName: centerName(centerId),
    hourOptions: [
      { value: ALL_HOURS, label: 'Todas las horas' },
      ...(firstPage?.hours ?? []).map((availableHour) => ({ value: String(availableHour).padStart(2, '0'), label: `${String(availableHour).padStart(2, '0')}:00` })),
    ],
    noFilters: activeFilters.length === 0,
    activeFilters,
    openSlots: firstPage?.openSlots ?? null,
    warnings: firstPage?.warnings ?? [],
    statusChange,
    loading: consultation.isPending,
    error: consultation.error,
    retry: () => void consultation.refetch(),
    hasNextPage: Boolean(consultation.hasNextPage),
    fetchingNextPage: consultation.isFetchingNextPage,
    fetchNextPage: () => void consultation.fetchNextPage(),
  };
}
