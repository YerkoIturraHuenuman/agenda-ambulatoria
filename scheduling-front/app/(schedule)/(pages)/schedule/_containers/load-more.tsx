import type { Ref } from 'react';
import { RoomCardSkeleton } from '../_components/schedule-skeletons';

interface Props {
  hasMore: boolean;
  loading: boolean;
  sentinelRef: Ref<HTMLDivElement>;
}

export function LoadMore({ hasMore, loading, sentinelRef }: Props) {
  if (!hasMore && !loading) return null;
  if (loading) {
    return (
      <div className="mt-4 grid items-start gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,25rem),1fr))]" aria-busy="true">
        <span className="sr-only">Cargando más salas…</span>
        {[0, 1, 2].map((position) => (
          <RoomCardSkeleton key={position} />
        ))}
      </div>
    );
  }
  return <div ref={sentinelRef} className="mt-5 flex min-h-8 items-center justify-center py-2" aria-hidden />;
}
