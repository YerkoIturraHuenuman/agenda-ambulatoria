'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useNotify } from '@/hooks/use-notify';
import { useServerNow } from '@/hooks/use-server-now';
import { ApiError } from '@/services/http-client';
import { type AppointmentStatus } from '@/utils/statuses';
import { STATUS_LABEL } from '@/constants/statuses.constants';
import { time } from '@/utils/dates';
import { changeAppointmentStatusAction } from '../../../_services/schedule/schedule.actions';
import { getAuthToken } from '@/utils/auth-token';
import { unwrap } from '@/utils/action-result';
import type { ScheduleAppointment } from '../../../_types/schedule.types';
import { applyStatusToSchedulePages, type SchedulePages } from '../../../_utils/schedule-cache';
import type { AppointmentAction } from '../../../_utils/transitions';

interface Pending {
  appointment: ScheduleAppointment;
  action: AppointmentAction;
}

interface Dialog {
  title: string;
  description: string;
  confirm: string;
}

function dialog({ appointment, action }: Pending): Dialog {
  return action.status === 'cancelled'
    ? {
        title: '¿Cancelar esta cita?',
        description: `Se cancelará la cita de ${appointment.patient.id}. Si faltan 60 minutos o más, el cupo queda disponible para la lista de espera. No se puede deshacer.`,
        confirm: 'Cancelar cita',
      }
    : {
        title: '¿Registrar que no asistió?',
        description: `Se registrará que ${appointment.patient.id} no asistió. Cuenta para el riesgo de inasistencia y no se puede deshacer.`,
        confirm: 'Registrar que no asistió',
      };
}

export function useChangeStatus() {
  const now = useServerNow();
  const queryClient = useQueryClient();
  const notify = useNotify();
  const [pending, setPending] = useState<Pending | null>(null);
  const [appointmentInProcess, setAppointmentInProcess] = useState<string | null>(null);
  const lastDialog = useRef<Dialog>({ title: '', description: '', confirm: '' });
  if (pending) lastDialog.current = dialog(pending);

  const mutation = useMutation({
    mutationFn: async ({ appointment, action }: Pending) =>
      unwrap(await changeAppointmentStatusAction(getAuthToken(), appointment.id, action.status)),
    onMutate: ({ appointment }) => setAppointmentInProcess(appointment.id),
    onSuccess: (actionResult, { appointment }) => {
      const nextStatus = actionResult.appointment.status;
      if (nextStatus === 'cancelled') {
        if (actionResult.releasedSlot) {
          notify.success(`Cita cancelada. Se liberó el cupo de las ${time(actionResult.releasedSlot.startsAt)}.`, {
            description: 'Ya puedes ofrecérselo a la lista de espera.',
            action: { label: 'Ofrecer cupo', href: `/slots?slot=${actionResult.releasedSlot!.id}` },
            duration: 8000,
          });
        } else {
          notify.success('Cita cancelada.', { description: 'Faltaba menos de 60 minutos, por eso el cupo no se ofrece.' });
        }
      } else {
        notify.success(`${appointment.patient.id}: ${STATUS_LABEL[nextStatus].toLowerCase()}.`);
      }
      for (const query of queryClient.getQueryCache().findAll({ queryKey: ['schedule'] })) {
        const statusFilter = (query.queryKey[4] ?? null) as AppointmentStatus | null;
        queryClient.setQueryData(query.queryKey, (cachedData: unknown) =>
          applyStatusToSchedulePages(cachedData as SchedulePages | undefined, appointment.id, nextStatus, statusFilter),
        );
      }
      if (actionResult.releasedSlot) void queryClient.invalidateQueries({ queryKey: ['schedule'] });
      void queryClient.invalidateQueries({ queryKey: ['slots'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (error) => {
      notify.error(error instanceof ApiError ? error.message : 'No se pudo registrar el cambio.');
      void queryClient.invalidateQueries({ queryKey: ['schedule'] });
    },
    onSettled: () => {
      setAppointmentInProcess(null);
      setPending(null);
    },
  });

  const choose = (appointment: ScheduleAppointment, action: AppointmentAction) => {
    if (action.irreversible) setPending({ appointment, action });
    else mutation.mutate({ appointment, action });
  };

  return {
    choose,
    nowMs: now ? now.getTime() : null,
    inProcessId: appointmentInProcess,
    openDialog: pending !== null,
    dialog: lastDialog.current,
    confirm: () => pending && mutation.mutate(pending),
    discard: () => setPending(null),
    sending: mutation.isPending,
  };
}
