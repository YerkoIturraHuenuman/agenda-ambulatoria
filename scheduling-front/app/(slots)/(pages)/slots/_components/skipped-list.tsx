import { Info } from 'lucide-react';
import type { Skipped } from '../../../_types/slots.types';

export function SkippedList({ skipped }: { skipped: Skipped[] }) {
  if (skipped.length === 0) return null;
  return (
    <details className="group mt-6 rounded-card border border-line bg-surface-2">
      <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-sm font-medium text-ink-2 [@media(hover:hover)]:hover:text-brand-700">
        <Info className="size-4" aria-hidden />
        {skipped.length === 1 ? '1 persona no entra en este cupo' : `${skipped.length} personas no entran en este cupo`}
      </summary>
      <ul className="divide-y divide-line border-t border-line">
        {skipped.map((skippedCandidate) => (
          <li key={skippedCandidate.patientId} className="px-4 py-3 text-sm">
            <span className="font-mono font-semibold text-ink">{skippedCandidate.patientId}</span>
            <span className="text-ink-3"> · Prioridad {skippedCandidate.priority}</span>
            <p className="mt-0.5 text-ink-2">{skippedCandidate.reason}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}
