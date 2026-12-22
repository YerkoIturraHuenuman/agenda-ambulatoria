import { CircleCheck, Hourglass, PhoneOff, Send, ThumbsDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { dateTime } from '@/utils/dates';
import type { Slot, Offer, RecordableResponse } from '../../../_types/slots.types';
import { slotSituation } from '../../../_utils/slots';

interface Props {
  slot: Slot;
  pending?: Offer;
  next?: string;
  offering: boolean;
  answering: boolean;
  onOffer: (patientId: string) => void;
  onRespond: (offer: Offer, response: RecordableResponse) => void;
}

export function OfferBlock({ slot, pending, next, offering, answering, onOffer, onRespond }: Props) {
  const situation = slotSituation(slot);

  if (situation === 'recovered') {
    return (
      <div className="flex items-start gap-3 rounded-card bg-ok-50 p-4 text-ok-600">
        <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
        <p className="text-sm font-medium">Este cupo ya fue recuperado: alguien de la lista de espera tomó la hora.</p>
      </div>
    );
  }
  if (situation === 'expired') {
    return <p className="rounded-card bg-brand-50 p-4 text-sm text-ink-2">La hora de este cupo ya pasó, por eso no se puede ofrecer.</p>;
  }

  if (pending) {
    return (
      <section aria-label="Oferta en curso" className="rounded-card border border-sky-500/40 bg-sky-50 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Hourglass className="size-4 text-sky-700" aria-hidden />
          <h3 className="font-semibold text-ink">Esperando respuesta de</h3>
          <span className="font-mono font-semibold text-ink">{pending.patientId}</span>
          <Badge tone="info">Oferta {pending.order}</Badge>
        </div>
        <p className="mt-1 text-sm text-ink-2">Ofrecida {dateTime(pending.offeredAt)}. Registra lo que respondió.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="success" disabled={answering} onClick={() => onRespond(pending, 'accepted')}>
            <CircleCheck className="size-4" aria-hidden />
            Aceptó
          </Button>
          <Button variant="secondary" disabled={answering} onClick={() => onRespond(pending, 'rejected')}>
            <ThumbsDown className="size-4" aria-hidden />
            Rechazó
          </Button>
          <Button variant="secondary" disabled={answering} onClick={() => onRespond(pending, 'no_answer')}>
            <PhoneOff className="size-4" aria-hidden />
            No contestó
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Ofrecer cupo" className="rounded-card border border-brand-200 bg-brand-50 p-4">
      <h3 className="font-semibold text-ink">{next ? 'Ofrecer a la primera de la lista' : 'Sin candidatos para ofrecer'}</h3>
      <p className="mt-1 text-sm text-ink-2">
        {next
          ? `Le toca a ${next}. Queda registrada la oferta; si rechaza o no contesta, el cupo pasa a la siguiente persona.`
          : 'Nadie de la lista cumple las condiciones por ahora.'}
      </p>
      {next && (
        <Button variant="primary" className="mt-4" loading={offering} onClick={() => onOffer(next)}>
          <Send className="size-4" aria-hidden />
          Ofrecer a {next}
        </Button>
      )}
    </section>
  );
}
