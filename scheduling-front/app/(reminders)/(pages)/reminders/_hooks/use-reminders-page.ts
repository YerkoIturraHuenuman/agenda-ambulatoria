'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useAppContext } from '@/hooks/use-app-context';
import { useNotify } from '@/hooks/use-notify';
import { useSearch } from '@/hooks/use-search';
import { ApiError } from '@/services/http-client';
import { generateRemindersAction, sendReminderAction } from '../../../_services/reminders/reminders.actions';
import { listReminders } from '../../../_services/reminders/reminders.service';
import { getAuthToken } from '@/utils/auth-token';
import { unwrap } from '@/utils/action-result';
import type { DeliveryFilter } from '../../../_types/reminders.types';
import { totalPages, validDate, validFilter } from '../../../_utils/reminders';
import { useRetained } from '@/hooks/use-retained';
import { NO_MATCHES, NONE_PENDING, NONE_SENT, PAGE_SIZE } from '../../../_constants/reminders.constants';

export function useRemindersPage() {
  const { centerId, today } = useAppContext();
  const queryClient = useQueryClient();
  const notify = useNotify();
  const parameters = useSearchParams();
  const [chosenDate, setChosenDate] = useState<string | null>(validDate(parameters.get('date')));
  const [filter, setFilter] = useState<DeliveryFilter>(validFilter(parameters.get('filter')));
  const [page, setPage] = useState(1);
  const search = useSearch(parameters.get('search') ?? '');
  const [sendingId, setSendingId] = useState<number | null>(null);
  const [toSendId, setToSendId] = useState<number | null>(null);

  const date = chosenDate ?? today ?? '';
  const key = ['reminders', centerId, date];

  const generate = useQuery({
    queryKey: ['reminder-queue', centerId, date],
    queryFn: async () => unwrap(await generateRemindersAction(getAuthToken(), centerId!, date)),
    enabled: Boolean(centerId && date),
  });

  const list = useQuery({
    queryKey: [...key, filter, search.term, page],
    queryFn: ({ signal }) => listReminders({ centerId: centerId!, date, status: filter, search: search.term || undefined, page: page, pageSize: PAGE_SIZE }, signal),
    enabled: Boolean(centerId && date) && generate.isSuccess,
    placeholderData: (previous) => previous,
  });

  const messageError = (error: unknown) => notify.error(error instanceof ApiError ? error.message : 'No se pudo completar la acción. Intenta de nuevo.');

  const send = useMutation({
    mutationFn: async (id: number) => unwrap(await sendReminderAction(getAuthToken(), id)),
    onMutate: (id) => setSendingId(id),
    onSuccess: (response, id) => {
      const patientId = list.data?.items.find((reminder) => reminder.id === id)?.patientId;
      notify.success(patientId ? `Recordatorio enviado a ${patientId}.` : 'Recordatorio enviado.');
      void queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
    onError: (error) => {
      messageError(error);
      void queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
    onSettled: () => {
      setSendingId(null);
      setToSendId(null);
    },
  });

  const changeFilter = (nextFilter: string) => {
    setFilter(nextFilter as DeliveryFilter);
    setPage(1);
  };

  const toSend = toSendId === null ? null : (list.data?.items.find((reminder) => reminder.id === toSendId) ?? null);
  const shownToSend = useRetained(toSend, toSend !== null);

  return {
    emptyState: search.term !== '' ? NO_MATCHES : filter === 'sent' ? NONE_SENT : NONE_PENDING,
    dialogDescription: `Se enviará el recordatorio a ${shownToSend?.patientId ?? 'el paciente'} y quedará marcado como enviado. No se puede deshacer.`,
    sendingToSend: toSendId !== null && sendingId === toSendId,
    date,
    changeDate: (nextDate: string) => {
      if (nextDate) {
        setChosenDate(nextDate);
        setPage(1);
      }
    },
    filter,
    changeFilter: changeFilter,
    search: search.text,
    searching: search.term !== '',
    changeSearch: (searchText: string) => {
      search.change(searchText);
      setPage(1);
    },
    data: list.data,
    loading: !generate.isSuccess || list.isPending,
    error: generate.error ?? list.error,
    retry: () => void (generate.error ? generate.refetch() : list.refetch()),
    page,
    pages: totalPages(list.data?.total ?? 0),
    previous: () => setPage((currentPage) => Math.max(1, currentPage - 1)),
    next: () => setPage((currentPage) => currentPage + 1),
    send: (id: number) => setToSendId(id),
    toSend,
    confirmSend: () => toSendId !== null && send.mutate(toSendId),
    cancelSend: () => setToSendId(null),
    isSending: (id: number) => sendingId === id,
  };
}
