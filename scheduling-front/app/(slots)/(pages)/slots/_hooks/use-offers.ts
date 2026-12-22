'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNotify } from '@/hooks/use-notify';
import { ApiError } from '@/services/http-client';
import { offerSlotAction, recordResponseAction } from '../../../_services/slots/slots.actions';
import { listOffers } from '../../../_services/slots/slots.service';
import { getAuthToken } from '@/utils/auth-token';
import { unwrap } from '@/utils/action-result';
import { useRetained } from '@/hooks/use-retained';
import { confirmationDialog } from '../../../_utils/confirmation';
import type { Confirmation, Offer, RecordableResponse } from '../../../_types/slots.types';
import { responseMessage, pendingOffer } from '../../../_utils/offers';

export function useOffers(slotId: number | null) {
  const queryClient = useQueryClient();
  const notify = useNotify();
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const dialog = useRetained(confirmationDialog(confirmation), confirmation !== null);

  const history = useQuery({
    queryKey: ['slots', 'offers', slotId],
    queryFn: ({ signal }) => listOffers(slotId!, signal),
    enabled: slotId !== null,
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['slots'] });
    void queryClient.invalidateQueries({ queryKey: ['schedule'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
  const failure = (error: unknown) => {
    notify.error(error instanceof ApiError ? error.message : 'No se pudo registrar. Intenta de nuevo.');
    refresh();
  };

  const offer = useMutation({
    mutationFn: async () => unwrap(await offerSlotAction(getAuthToken(), slotId!)),
    onSuccess: (createdOffer) => {
      notify.success(`Cupo ofrecido a ${createdOffer.patientId}.`, { description: 'Registra su respuesta cuando la tengas.' });
      refresh();
    },
    onError: failure,
    onSettled: () => setConfirmation(null),
  });

  const respond = useMutation({
    mutationFn: async ({ offer, response }: { offer: Offer; response: RecordableResponse }) => unwrap(await recordResponseAction(getAuthToken(), offer.id, response)),
    onSuccess: (recordedResponse) => {
      const { title, detail } = responseMessage(recordedResponse);
      notify.success(title, { description: detail });
      refresh();
    },
    onError: failure,
    onSettled: () => setConfirmation(null),
  });

  const offers = history.data ?? [];
  return {
    offers,
    loading: history.isPending && slotId !== null,
    error: history.error,
    retry: () => void history.refetch(),
    pending: pendingOffer(offers),
    offer: (patientId: string) => setConfirmation({ type: 'offer', patientId }),
    offering: offer.isPending,
    respond: (offer: Offer, response: RecordableResponse) => setConfirmation({ type: 'response', offer, response }),
    answering: respond.isPending,
    confirmation,
    dialog,
    confirming: confirmation?.type === 'offer' ? offer.isPending : respond.isPending,
    confirm: () => {
      if (!confirmation) return;
      if (confirmation.type === 'offer') offer.mutate();
      else respond.mutate({ offer: confirmation.offer, response: confirmation.response });
    },
    discard: () => setConfirmation(null),
  };
}
