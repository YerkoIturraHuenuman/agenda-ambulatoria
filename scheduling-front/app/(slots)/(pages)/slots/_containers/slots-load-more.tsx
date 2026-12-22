import type { Ref } from 'react';
import { SlotCardSkeleton } from '../_components/slot-card';

interface Props {
  hasMore: boolean;
  loading: boolean;
  sentinelRef: Ref<HTMLDivElement>;
}

export function SlotsLoadMore({ hasMore, loading, sentinelRef }: Props) {
  if (loading) {
    return (
      <div className="mt-4 grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))]" aria-busy="true">
        <span className="sr-only">Cargando más cupos…</span>
        {[0, 1, 2].map((position) => (
          <SlotCardSkeleton key={position} />
        ))}
      </div>
    );
  }
  if (!hasMore) return null;
  return <div ref={sentinelRef} className="mt-5 min-h-8" aria-hidden />;
}
