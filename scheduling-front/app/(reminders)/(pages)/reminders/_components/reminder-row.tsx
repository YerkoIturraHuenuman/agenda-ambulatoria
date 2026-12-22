import { CircleCheck, Send } from 'lucide-react';
import { RiskBadge } from '@/components/risk-badge';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { dateTime, time } from '@/utils/dates';
import type { Reminder } from '../../../_types/reminders.types';

interface Props {
  reminder: Reminder;
  sending: boolean;
  onSend: (id: number) => void;
}

export function ReminderRow({ reminder: reminder, sending, onSend }: Props) {
  return (
    <li className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-4">
      <span className="grid size-9 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800" aria-label={`Prioridad ${reminder.position} de la cola`}>
        {reminder.position}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-mono text-sm font-semibold text-ink">{reminder.patientId}</span>
          <span className="text-sm text-ink-2">
            {time(reminder.appointmentStartsAt)} · {reminder.specialty} · Box {reminder.room}
          </span>
          {reminder.noShowRisk && <RiskBadge noShows90d={reminder.noShows90d} />}
        </div>
        <p className="mt-1 text-sm text-ink-3">{reminder.reason}</p>
      </div>
      {reminder.status === 'sent' ? (
        <div className="text-right">
          <Badge tone="ok">
            <CircleCheck className="size-3" aria-hidden />
            Enviado
          </Badge>
          {reminder.sentAt && <p className="mt-1 text-xs text-ink-3">{dateTime(reminder.sentAt)}</p>}
        </div>
      ) : (
        <Button variant="primary" size="sm" loading={sending} onClick={() => onSend(reminder.id)} aria-label={`Enviar recordatorio a ${reminder.patientId}`}>
          <Send className="size-4" aria-hidden />
          Enviar
        </Button>
      )}
    </li>
  );
}

export function ReminderRowSkeleton() {
  return (
    <li className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-4">
      <Skeleton className="size-9 rounded-full" />
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-3.5 w-48 max-w-full" />
        </div>
        <Skeleton className="h-3.5 w-56 max-w-full" />
      </div>
      <Skeleton className="h-9 w-24 rounded-control" />
    </li>
  );
}
