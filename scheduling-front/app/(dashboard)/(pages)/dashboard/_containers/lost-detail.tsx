import { ArrowLeft, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Paginator } from '@/components/ui/paginator';
import { SearchBox } from '@/components/ui/search-box';
import { Skeleton } from '@/components/ui/skeleton';
import { dateTime, dayMonthYear } from '@/utils/dates';
import { shortName } from '@/utils/users';
import { LOST_SEARCH_PLACEHOLDER, RECOVERED_REASON } from '../../../_constants/dashboard.constants';
import type { useLostDetail } from '../_hooks/use-lost-detail';

interface Props {
  detail: ReturnType<typeof useLostDetail>;
  reason: string;
  label: string;
  period: { from: string; to: string };
  onBack: () => void;
}

export function LostDetail({ detail: lostDetail, reason, label, period, onBack }: Props) {
  const showsRecoveredBy = reason === RECOVERED_REASON;

  return (
    <section aria-label={`Detalle: ${label}`} className="anim-fade">
      <Button variant="secondary" onClick={onBack}>
        <ArrowLeft className="size-4" aria-hidden />
        Volver al resumen
      </Button>
      <Card className="mt-4 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-semibold text-ink">{label}</h2>
            <p className="text-sm text-ink-2">
              Citas del {dayMonthYear(period.from)} al {dayMonthYear(period.to)}.
            </p>
          </div>
          <SearchBox value={lostDetail.search} onChange={lostDetail.changeSearch} label="Buscar en el detalle" placeholder={LOST_SEARCH_PLACEHOLDER} className="w-full sm:w-80" />
        </div>

        {lostDetail.error ? (
          <ErrorState message="No pudimos cargar el detalle." onRetry={lostDetail.retry} />
        ) : lostDetail.loading || !lostDetail.data ? (
          <div className="flex flex-col gap-3 p-5" aria-busy="true">
            <span className="sr-only">Cargando detalle…</span>
            {[0, 1, 2, 3].map((position) => (
              <Skeleton key={position} className="h-5 w-full" />
            ))}
          </div>
        ) : lostDetail.data.items.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={lostDetail.searching ? 'No encontramos citas con esa búsqueda' : 'No hay citas en este período'}
            description={lostDetail.searching ? 'Prueba con otro nombre, especialidad o box.' : 'Cambia las fechas para ver otras citas.'}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="border-b border-line bg-surface-2 text-xs font-medium text-ink-3">
                  <tr>
                    <th scope="col" className="px-5 py-2.5">Persona</th>
                    <th scope="col" className="px-3 py-2.5">Cita</th>
                    <th scope="col" className="px-3 py-2.5">Profesional</th>
                    <th scope="col" className="px-3 py-2.5">Box</th>
                    {showsRecoveredBy && <th scope="col" className="px-5 py-2.5">Ocupó el cupo</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {lostDetail.data.items.map((appointment) => (
                    <tr key={appointment.id}>
                      <td className="px-5 py-3 font-mono text-[0.8125rem] font-medium text-ink">{appointment.patientId}</td>
                      <td className="px-3 py-3 text-ink-2">
                        {dateTime(appointment.startsAt)}
                        <p className="text-xs text-ink-3">{appointment.specialty}</p>
                      </td>
                      <td className="px-3 py-3 text-ink-2">{shortName(appointment.professional)}</td>
                      <td className="px-3 py-3 text-ink-2">{appointment.room}</td>
                      {showsRecoveredBy && <td className="px-5 py-3 font-mono text-[0.8125rem] text-ink">{appointment.recoveredBy ?? '—'}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginator total={lostDetail.data.total} singular="cita" plural="citas" page={lostDetail.page} pages={lostDetail.pages} onPrevious={lostDetail.previous} onNext={lostDetail.next} />
          </>
        )}
      </Card>
    </section>
  );
}
