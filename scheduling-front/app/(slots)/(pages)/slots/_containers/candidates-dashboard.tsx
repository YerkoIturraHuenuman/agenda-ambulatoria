import { UsersRound } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { SlotCandidates } from '../../../_types/slots.types';
import { CandidateRow } from '../_components/candidate-row';
import { SkippedList } from '../_components/skipped-list';

interface Props {
  data?: SlotCandidates;
  loading: boolean;
  error: Error | null;
  onRetry: () => void;
}

export function CandidatesDashboard({ data, loading, error, onRetry }: Props) {
  if (error) return <ErrorState message="No pudimos cargar a quién ofrecer este cupo." onRetry={onRetry} />;
  if (loading || !data) {
    return (
      <div aria-busy="true">
        <span className="sr-only">Cargando candidatos…</span>
        <Skeleton className="mb-4 h-4 w-full max-w-lg" />
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((position) => (
            <div key={position} className="flex gap-4 rounded-card border border-line bg-surface p-4">
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-4 w-full max-w-md" />
              </div>
            </div>
          ))}
        </div>
        <Skeleton className="mt-4 h-4 w-40" />
      </div>
    );
  }
  return (
    <>
      <p className="mb-4 text-sm text-ink-2">
        {data.totalEligible === 0
          ? 'No queda nadie en la lista de espera a quien ofrecer este cupo.'
          : `Se ofrece en este orden: primero quien tiene mayor prioridad y, si empatan, quien espera hace más tiempo. ${data.totalEligible} ${data.totalEligible === 1 ? 'persona puede' : 'personas pueden'} recibir todavía una oferta.`}
      </p>
      {data.candidates.length === 0 ? (
        <EmptyState icon={UsersRound} title="Sin candidatos" description="Cuando alguien entre a la lista de espera de esta especialidad aparecerá aquí." />
      ) : (
        <ol className="flex flex-col gap-3">
          {data.candidates.map((candidate) => (
            <CandidateRow key={candidate.waitlistId} candidate={candidate} />
          ))}
        </ol>
      )}
      <SkippedList skipped={data.skipped} />
    </>
  );
}
