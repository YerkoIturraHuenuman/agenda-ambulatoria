import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Props {
  from: string;
  to: string;
  error: string | null;
  onFromChange: (date: string) => void;
  onToChange: (date: string) => void;
  onToday: () => void;
  onThreeDays: () => void;
}

export function PeriodFilters({ from, to, error, onFromChange, onToChange, onToday, onThreeDays }: Props) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="from" className="text-[0.8125rem] font-medium text-ink-2">
            Desde
          </label>
          <Input id="from" type="date" value={from} max={to || undefined} aria-invalid={Boolean(error)} onChange={(event) => onFromChange(event.target.value)} className="w-40" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="to" className="text-[0.8125rem] font-medium text-ink-2">
            Hasta
          </label>
          <Input id="to" type="date" value={to} min={from || undefined} aria-invalid={Boolean(error)} onChange={(event) => onToChange(event.target.value)} className="w-40" />
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onToday}>
            Solo hoy
          </Button>
          <Button variant="secondary" onClick={onThreeDays}>
            Hoy y 2 días
          </Button>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-bad-600">
          {error}
        </p>
      )}
    </div>
  );
}
