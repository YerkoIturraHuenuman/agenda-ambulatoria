import { TriangleAlert } from 'lucide-react';
import { cn } from '@/utils/cn';
import { type AppointmentStatus } from '@/utils/statuses';
import { STATUS_LABEL } from '@/constants/statuses.constants';
import { STATUSES_ORDER } from '../../../_constants/schedule.constants';

interface Props {
  count: Record<AppointmentStatus, number>;
  total: number;
  selected: AppointmentStatus | null;
  onToggle: (status: AppointmentStatus) => void;
  riskOnly: boolean;
  onToggleRisk: () => void;
}

export function ChipsStatus({ count, total, selected, onToggle, riskOnly, onToggleRisk }: Props) {
  return (
    <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm text-ink-2">{total} citas</span>
      {STATUSES_ORDER.filter((appointmentStatus) => count[appointmentStatus] > 0).map((appointmentStatus) => (
        <button
          key={appointmentStatus}
          type="button"
          aria-pressed={selected === appointmentStatus}
          onClick={() => onToggle(appointmentStatus)}
          className={cn(
            'inline-flex h-8 items-center gap-2 rounded-full border px-3 text-[0.8125rem] font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97]',
            selected === appointmentStatus
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-line-strong bg-surface text-ink-2 [@media(hover:hover)]:hover:border-brand-300 [@media(hover:hover)]:hover:bg-brand-50',
          )}
        >
          {STATUS_LABEL[appointmentStatus]}
          <span className={cn('tabular-nums', selected === appointmentStatus ? 'text-brand-100' : 'text-ink-3')}>{count[appointmentStatus]}</span>
        </button>
      ))}
      <button
        type="button"
        aria-pressed={riskOnly}
        onClick={onToggleRisk}
        className={cn(
          'inline-flex h-8 items-center gap-2 rounded-full border px-3 text-[0.8125rem] font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97]',
          riskOnly
            ? 'border-warn-600 bg-warn-600 text-white'
            : 'border-line-strong bg-surface text-ink-2 [@media(hover:hover)]:hover:border-brand-300 [@media(hover:hover)]:hover:bg-brand-50',
        )}
      >
        <TriangleAlert className="size-3.5" aria-hidden />
        Solo riesgo de inasistencia
      </button>
    </div>
  );
}
