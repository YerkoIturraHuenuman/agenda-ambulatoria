import { ArrowRight, Bell } from 'lucide-react';
import Link from 'next/link';
import { RiskBadge } from '@/components/risk-badge';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/utils/cn';
import { time } from '@/utils/dates';
import { RECOVERED_ORIGIN, SLOT_NOTE, SLOTS_ROUTE } from '../../../_constants/schedule.constants';
import type { ScheduleAppointment } from '../../../_types/schedule.types';
import { actions as actionList, type AppointmentAction } from '../../../_utils/transitions';
import { canRemind, reminderLink } from '../../../_utils/schedule';
import type { AppointmentTiming as Timing } from '../../../_types/schedule.types';
import { AppointmentTiming } from '../_components/appointment-timing';
import { AppointmentActions } from '../_components/appointment-actions';
import { StatusBadge } from '../_components/status-badge';

interface Props {
  appointment: ScheduleAppointment;
  date: string;
  timing: Timing;
  canNoShow: boolean;
  canAttend: boolean;
  occupied: boolean;
  onAction: (appointment: ScheduleAppointment, action: AppointmentAction) => void;
}

export function AppointmentRow({ appointment, date, timing, canNoShow, canAttend, occupied, onAction }: Props) {
  const { patient } = appointment;
  const actions = actionList(appointment.status, canNoShow, canAttend);
  return (
    <li
      aria-busy={occupied}
      className={cn(
        'cv-row grid grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 px-4 py-2.5 transition-opacity duration-150 @[22rem]:grid-cols-[3.5rem_minmax(0,1fr)_auto]',
        occupied && 'opacity-60',
      )}
    >
      <span className="font-medium text-ink">{time(appointment.startsAt)}</span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {timing && <AppointmentTiming timing={timing} />}
          <span className="font-mono text-[0.8125rem] font-medium text-ink">{patient.id}</span>
          {appointment.origin === RECOVERED_ORIGIN && (
            <Tooltip text={appointment.recoveredFrom ? `Recuperado de ${appointment.recoveredFrom}` : 'Recuperado desde la lista de espera'}>
              <Badge tone="ok" className="cursor-help">Cupo recuperado</Badge>
            </Tooltip>
          )}
          {patient.noShowRisk && <RiskBadge noShows90d={patient.noShows90d} />}
        </div>
        <p className="truncate text-xs text-ink-3">{appointment.consultationType.name}</p>
        {canRemind(appointment) && (
          <Link
            href={reminderLink(date, patient.id)}
            className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-brand-700 [@media(hover:hover)]:hover:text-brand-900"
          >
            <Bell className="size-3.5" aria-hidden />
            Ir al recordatorio
          </Link>
        )}
        {appointment.status === 'cancelled' && appointment.slotStatus === 'recovered' && <p className="text-xs font-medium text-brand-700">{SLOT_NOTE.recovered}</p>}
        {appointment.status === 'cancelled' && appointment.slotStatus === 'open' && appointment.slotId && (
          <Link
            href={`${SLOTS_ROUTE}?slot=${appointment.slotId}`}
            className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-brand-700 [@media(hover:hover)]:hover:text-brand-900"
          >
            {SLOT_NOTE.open}
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        )}
      </div>
      <div className="col-start-2 flex items-center gap-1.5 @[22rem]:col-start-auto">
        <StatusBadge status={appointment.status} />
        <AppointmentActions patient={patient.id} actions={actions} disabled={occupied} onChoose={(action) => onAction(appointment, action)} />
      </div>
    </li>
  );
}
