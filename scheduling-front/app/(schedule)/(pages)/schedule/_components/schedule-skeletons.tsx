import { Skeleton } from '@/components/ui/skeleton';

export function RoomCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
      <div className="flex items-center gap-3 border-b border-line bg-surface-2 px-4 py-3">
        <Skeleton className="h-9 w-16 rounded-control" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-4 w-40 max-w-[70%]" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-3 w-12" />
      </div>
      <ul className="divide-y divide-line">
        {[0, 1, 2, 3, 4].map((position) => (
          <li key={position} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
            <Skeleton className="h-4 w-10" />
            <div className="min-w-0 space-y-1.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ScheduleFiltersSkeleton() {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2" aria-hidden>
      <Skeleton className="mr-1 h-4 w-14" />
      {[0, 1, 2, 3].map((position) => (
        <Skeleton key={position} className="h-8 w-24 rounded-full" />
      ))}
    </div>
  );
}

export function ScheduleGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid items-start gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,25rem),1fr))]" aria-busy="true">
      <span className="sr-only">Cargando agenda…</span>
      {Array.from({ length: count }, (unused, position) => (
        <RoomCardSkeleton key={position} />
      ))}
    </div>
  );
}
