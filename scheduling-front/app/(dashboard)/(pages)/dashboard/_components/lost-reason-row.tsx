import { ArrowRight } from 'lucide-react';
import { hours } from '@/utils/dates';
import type { DashboardSummary } from '../../../_types/dashboard.types';

interface Props {
  item: DashboardSummary['lostByReason'][number];
  max: number;
  onOpen: (reason: string, label: string) => void;
}

export function LostReasonRow({ item, max, onOpen }: Props) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="min-w-0 text-ink">{item.label}</span>
        <span className="shrink-0 font-medium text-ink">
          {item.appointments} {item.appointments === 1 ? 'cita' : 'citas'} <span className="font-normal text-ink-3">· {hours(item.hours)} perdidas</span>
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-brand-50" aria-hidden>
        <div className="h-full rounded-full bg-brand-500" style={{ width: `${(item.hours / max) * 100}%` }} />
      </div>
      <button
        type="button"
        onClick={() => onOpen(item.reason, item.label)}
        aria-label={`Ver detalle de: ${item.label}`}
        className="mt-1.5 inline-flex items-center gap-1 text-sm font-medium text-brand-700 [@media(hover:hover)]:hover:text-brand-900"
      >
        Ver detalle
        <ArrowRight className="size-4" aria-hidden />
      </button>
    </li>
  );
}
