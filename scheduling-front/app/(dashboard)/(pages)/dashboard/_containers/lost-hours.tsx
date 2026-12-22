import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { hours } from '@/utils/dates';
import type { DashboardSummary } from '../../../_types/dashboard.types';
import { LostReasonRow } from '../_components/lost-reason-row';

interface Props {
  summary: DashboardSummary;
  onOpenDetail: (reason: string, label: string) => void;
}

export function LostHours({ summary, onOpenDetail }: Props) {
  const reasons = summary.lostByReason;
  const highestHours = Math.max(...reasons.map((lostReason) => lostReason.hours), 1);
  return (
    <Card className="p-5">
      <h2 className="font-semibold text-ink">Por qué se pierden horas</h2>
      <p className="mt-0.5 text-sm text-ink-2">
        {summary.hours.recovered > 0 ? `Se recuperaron ${hours(summary.hours.recovered)} gracias a la lista de espera.` : 'Aún no se recupera ninguna hora en este período.'}
      </p>
      {reasons.length === 0 ? (
        <p className="mt-6 text-sm text-ink-3">No hay horas perdidas en este período.</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {reasons.map((lostReason) => (
            <LostReasonRow key={lostReason.reason} item={lostReason} max={highestHours} onOpen={onOpenDetail} />
          ))}
        </ul>
      )}
    </Card>
  );
}

export function LostHoursSkeleton() {
  return (
    <Card className="p-5" aria-busy="true">
      <Skeleton className="h-5 w-44" />
      <Skeleton className="mt-2 h-4 w-64 max-w-full" />
      <div className="mt-5 flex flex-col gap-4">
        {[0, 1, 2, 3].map((position) => (
          <div key={position}>
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-4 w-44 max-w-[60%]" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="mt-2 h-2 w-full rounded-full" />
          </div>
        ))}
      </div>
    </Card>
  );
}
