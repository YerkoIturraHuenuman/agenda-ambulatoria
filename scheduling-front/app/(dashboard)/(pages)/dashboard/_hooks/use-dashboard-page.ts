'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import type { ActiveFilter } from '@/components/ui/active-filters';
import { useAppContext } from '@/hooks/use-app-context';
import { useSearch } from '@/hooks/use-search';
import { listPeriodOffers, getSummary } from '../../../_services/dashboard/dashboard.service';
import { getPeriodError, defaultPeriod, totalPages } from '../../../_utils/dashboard';
import { PAGE_SIZE, RESPONSE_OPTIONS } from '../../../_constants/dashboard.constants';

export function useDashboardPage() {
  const { centerId, user, today, role } = useAppContext();
  const [range, setRange] = useState<{ from: string; to: string } | null>(null);
  const [response, setResponse] = useState('all');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<{ reason: string; label: string } | null>(null);
  const search = useSearch();

  const period = range ?? (today ? defaultPeriod(today) : { from: '', to: '' });
  const periodError = getPeriodError(period.from, period.to);
  const enabled = Boolean(centerId && user && role === 'manager' && !periodError);

  const summary = useQuery({
    queryKey: ['dashboard', 'summary', centerId, period.from, period.to],
    queryFn: ({ signal }) => getSummary({ centerId: centerId!, ...period }, signal),
    enabled: enabled,
    placeholderData: (previous) => previous,
  });

  const offers = useQuery({
    queryKey: ['dashboard', 'offers', centerId, period.from, period.to, response, search.term, page],
    queryFn: ({ signal }) =>
      listPeriodOffers(
        { centerId: centerId!, ...period, response: response === 'all' ? undefined : response, search: search.term || undefined, page: page, pageSize: PAGE_SIZE },
        signal,
      ),
    enabled: enabled,
    placeholderData: (previous) => previous,
  });

  const changePeriod = (periodChange: Partial<{ from: string; to: string }>) => {
    setRange({ ...period, ...periodChange });
    setPage(1);
  };

  return {
    isManager: role === 'manager',
    detail,
    openDetail: (reason: string, label: string) => setDetail({ reason, label }),
    closeDetail: () => setDetail(null),
    period,
    periodError,
    changeFrom: (from: string) => changePeriod({ from }),
    changeTo: (to: string) => changePeriod({ to }),
    todayOnly: () => today && changePeriod({ from: today, to: today }),
    threeDays: () => today && changePeriod(defaultPeriod(today)),
    summary: {
      data: summary.data,
      loading: summary.isPending && enabled,
      error: summary.error,
      retry: () => void summary.refetch(),
    },
    offers: {
      data: offers.data,
      loading: offers.isPending && enabled,
      error: offers.error,
      retry: () => void offers.refetch(),
      search: search.text,
      searching: search.term !== '' || response !== 'all',
      changeSearch: (searchText: string) => {
        search.change(searchText);
        setPage(1);
      },
      activeFilters: (response !== 'all'
        ? [{ key: 'response', label: RESPONSE_OPTIONS.find((option) => option.value === response)?.label ?? response, onRemove: () => { setResponse('all'); setPage(1); } }]
        : []) as ActiveFilter[],
      response,
      changeResponse: (nextResponse: string) => {
        setResponse(nextResponse);
        setPage(1);
      },
      page,
      pages: totalPages(offers.data?.total ?? 0),
      previous: () => setPage((currentPage) => Math.max(1, currentPage - 1)),
      next: () => setPage((currentPage) => currentPage + 1),
    },
  };
}
