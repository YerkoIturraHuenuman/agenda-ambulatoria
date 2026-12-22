import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { shortDate, time } from '@/utils/dates';
import type { Slot } from '../../../_types/slots.types';
import { isOpenSituation, slotSituation, offersText } from '../../../_utils/slots';
import { SITUATION_LABEL, SITUATION_TONE } from '../../../_constants/slots.constants';

interface Props {
  slot: Slot;
  centerName?: string;
  onOpen: (id: number) => void;
}

export function SlotCard({ slot, centerName, onOpen }: Props) {
  const situation = slotSituation(slot);
  return (
    <Card className="flex transition-[border-color,transform] duration-150 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-brand-300">
      <button
        type="button"
        onClick={() => onOpen(slot.id)}
        className="flex w-full flex-col gap-3 rounded-card p-4 text-left active:scale-[0.99]"
        aria-label={`Ver a quién ofrecer el cupo de ${slot.specialty.name} del ${shortDate(slot.startsAt)} a las ${time(slot.startsAt)}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-lg font-semibold text-ink">
              {shortDate(slot.startsAt)} · {time(slot.startsAt)}
            </p>
            <p className="text-sm text-ink-2">{slot.specialty.name}</p>
          </div>
          <Badge tone={SITUATION_TONE[situation]}>{SITUATION_LABEL[situation]}</Badge>
        </div>
        <p className="text-sm text-ink-3">
          {slot.professional.name.replace(/\s*\(.*\)\s*$/, '')} · Box {slot.room}
          {centerName && ` · ${centerName}`}
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-sm">
          <span className="text-ink-2">{offersText(slot.offers.total)}</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-brand-700">
            {isOpenSituation(situation) ? 'Ver candidatos' : 'Ver detalle'}
            <ArrowRight className="size-4" aria-hidden />
          </span>
        </div>
      </button>
    </Card>
  );
}

export function SlotCardSkeleton() {
  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-5 w-36 max-w-full" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Skeleton className="mt-3 h-4 w-48 max-w-full" />
      <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-24" />
      </div>
    </div>
  );
}
