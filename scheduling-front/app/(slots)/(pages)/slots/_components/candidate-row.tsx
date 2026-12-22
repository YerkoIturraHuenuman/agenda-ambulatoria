import { Badge } from '@/components/ui/badge';
import { dayMonthYear } from '@/utils/dates';
import type { Candidate } from '../../../_types/slots.types';
import { PRIORITY_LABEL, PRIORITY_TONE } from '../../../_constants/slots.constants';

export function CandidateRow({ candidate }: { candidate: Candidate }) {
  return (
    <li className="flex gap-4 rounded-card border border-line bg-surface p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800" aria-label={`Lugar ${candidate.position}`}>
        {candidate.position}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-semibold text-ink">{candidate.patientId}</span>
          <Badge tone={PRIORITY_TONE[candidate.priority] ?? 'neutral'}>Prioridad {PRIORITY_LABEL[candidate.priority] ?? candidate.priority}</Badge>
          <span className="text-xs text-ink-3">En espera desde {dayMonthYear(candidate.entryDate)}</span>
        </div>
        <p className="mt-1.5 text-sm text-ink-2">{candidate.reason}</p>
      </div>
    </li>
  );
}
