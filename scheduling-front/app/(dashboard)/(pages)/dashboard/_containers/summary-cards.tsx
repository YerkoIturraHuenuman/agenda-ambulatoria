import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/cn';
import { hours, percentage } from '@/utils/dates';
import type { DashboardSummary } from '../../../_types/dashboard.types';
import { FigureCard } from '../_components/figure-card';

export function SummaryCards({ summary }: { summary: DashboardSummary }) {
  const { slots, hours: lostHours } = summary;
  return (
    <section aria-label="Resumen del período" className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))]">
      <FigureCard label="Cupos liberados" value={String(slots.released)} help="Horas que quedaron libres por una cancelación con 60 minutos o más de aviso." />
      <FigureCard
        label="Cupos recuperados"
        value={String(slots.recovered)}
        help={slots.recoveryRate === null ? 'Aún no hay cupos liberados para medir.' : `${percentage(slots.recoveryRate)} de los liberados los tomó alguien de la lista de espera.`}
      />
      <FigureCard label="En gestión" value={String(slots.inManagement)} help="Todavía se pueden ofrecer: la hora no ha pasado." />
      <FigureCard
        label="Horas perdidas"
        value={hours(lostHours.netLost)}
        help={lostHours.netLostPercentage === null ? 'Sin horas agendadas en el período.' : `${percentage(lostHours.netLostPercentage)} de ${hours(lostHours.scheduled)} agendadas, descontado lo recuperado.`}
      />
    </section>
  );
}

export function SummaryCardsSkeleton() {
  return (
    <section aria-label="Cargando resumen del período" aria-busy="true" className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))]">
      {[0, 1, 2, 3].map((position) => (
        <Card key={position} className={cn('p-4', position === 1 && 'border-brand-300 bg-brand-50')}>
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-2 h-9 w-20" />
          <Skeleton className="mt-3 h-3.5 w-full" />
          <Skeleton className="mt-1.5 h-3.5 w-3/4" />
        </Card>
      ))}
    </section>
  );
}
