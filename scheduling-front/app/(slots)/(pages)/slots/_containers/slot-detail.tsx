import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { Slot, SlotCandidates, Offer, RecordableResponse } from '../../../_types/slots.types';
import { slotSituation } from '../../../_utils/slots';
import { SLOT_UNAVAILABLE_MESSAGE } from '../../../_constants/slots.constants';
import { OfferBlock } from '../_components/offer-block';
import { OffersHistory, OffersHistorySkeleton } from '../_components/offers-history';
import { CandidatesDashboard } from './candidates-dashboard';

interface Props {
  userName: (id: string | null) => string;
  fallbackSlot?: Slot;
  candidates: { data?: SlotCandidates; loading: boolean; error: Error | null; unavailable: boolean; retry: () => void };
  offers: {
    list: Offer[];
    pending?: Offer;
    loading: boolean;
    offering: boolean;
    answering: boolean;
    offer: (patientId: string) => void;
    respond: (offer: Offer, response: RecordableResponse) => void;
  };
}

export function SlotDetail({ userName, fallbackSlot, candidates, offers }: Props) {
  const slot = candidates.data?.slot;

  if (candidates.unavailable) {
    const situation = fallbackSlot ? slotSituation(fallbackSlot) : null;
    const explained = situation === 'recovered' || situation === 'expired';
    return (
      <div className="flex flex-col gap-6">
        {fallbackSlot && explained && (
          <OfferBlock slot={fallbackSlot} next={undefined} offering={false} answering={false} onOffer={offers.offer} onRespond={offers.respond} />
        )}
        <section aria-labelledby="title-history">
          <h3 id="title-history" className="mb-2 text-sm font-semibold text-ink">
            Historial de ofertas
          </h3>
          {offers.loading ? <OffersHistorySkeleton /> : <OffersHistory offers={offers.list} userName={userName} />}
        </section>
        {!explained && <p className="rounded-card bg-brand-50 p-4 text-sm text-ink-2">{SLOT_UNAVAILABLE_MESSAGE}</p>}
      </div>
    );
  }
  if (candidates.error) return <ErrorState message="No pudimos cargar este cupo." onRetry={candidates.retry} />;
  if (!slot) return <SlotDetailSkeleton />;

  return (
    <div className="flex flex-col gap-6">
      <OfferBlock
        slot={slot}
        pending={offers.pending}
        next={candidates.data?.candidates[0]?.patientId}
        offering={offers.offering}
        answering={offers.answering}
        onOffer={offers.offer}
        onRespond={offers.respond}
      />
      <section aria-labelledby="title-history">
        <h3 id="title-history" className="mb-2 text-sm font-semibold text-ink">
          Historial de ofertas
        </h3>
        {offers.loading ? <OffersHistorySkeleton /> : <OffersHistory offers={offers.list} userName={userName} />}
      </section>
      {slot.status === 'open' && (
        <section aria-labelledby="candidates-title">
          <h3 id="candidates-title" className="mb-2 text-sm font-semibold text-ink">
            Quién sigue en la lista
          </h3>
          <CandidatesDashboard data={candidates.data} loading={candidates.loading} error={candidates.error} onRetry={candidates.retry} />
        </section>
      )}
    </div>
  );
}

function SlotDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="sr-only">Cargando detalle del cupo…</span>
      <div className="rounded-card border border-line bg-surface-2 p-4">
        <Skeleton className="h-5 w-52 max-w-full" />
        <Skeleton className="mt-2 h-4 w-full max-w-sm" />
        <Skeleton className="mt-4 h-9 w-40" />
      </div>
      <section>
        <Skeleton className="mb-2 h-4 w-36" />
        <div className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface">
          {[0, 1].map((position) => (
            <div key={position} className="flex items-start gap-3 px-4 py-3">
              <Skeleton className="size-6 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-40 max-w-full" />
                <Skeleton className="h-3 w-56 max-w-full" />
              </div>
            </div>
          ))}
        </div>
      </section>
      <section>
        <Skeleton className="mb-2 h-4 w-44" />
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((position) => (
            <div key={position} className="flex gap-4 rounded-card border border-line bg-surface p-4">
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-5 w-24 rounded-full" />
                </div>
                <Skeleton className="h-4 w-full max-w-md" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
