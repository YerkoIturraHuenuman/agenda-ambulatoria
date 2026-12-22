import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { dateTime } from '@/utils/dates';
import { RESPONSE_LABEL, RESPONSE_TONE } from '@/constants/offer-responses.constants';
import type { Offer } from '../../../_types/slots.types';

export function OffersHistory({ offers, userName }: { offers: Offer[]; userName: (id: string | null) => string }) {
  if (offers.length === 0) return <p className="text-sm text-ink-3">Este cupo todavía no se ha ofrecido a nadie.</p>;
  return (
    <ol className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface">
      {[...offers].reverse().map((offer) => (
        <li key={offer.id} className="flex items-start gap-3 px-4 py-3">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-ink-2">{offer.order}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-semibold text-ink">{offer.patientId}</span>
              <Badge tone={RESPONSE_TONE[offer.response]}>{RESPONSE_LABEL[offer.response]}</Badge>
            </div>
            <p className="mt-0.5 text-xs text-ink-3">
              Ofrecida {dateTime(offer.offeredAt)} por {userName(offer.offeredBy)}
              {offer.answeredAt && ` · respondida ${dateTime(offer.answeredAt)} por ${userName(offer.answeredBy)}`}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function OffersHistorySkeleton() {
  return (
    <div className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface" aria-busy="true">
      <span className="sr-only">Cargando historial de ofertas…</span>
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
  );
}
