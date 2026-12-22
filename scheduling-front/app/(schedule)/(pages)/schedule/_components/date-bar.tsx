import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, type Option } from '@/components/ui/select';
import { capitalize, longDate } from '@/utils/dates';

interface Props {
  date: string;
  isToday: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onDate: (date: string) => void;
  professionalId: string;
  professionalOptions: Option[];
  onProfessional: (id: string) => void;
  children?: ReactNode;
}

export function DateBar({ date, isToday, onPrevious, onNext, onToday, onDate, professionalId, professionalOptions, onProfessional, children }: Props) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-1.5">
        <Button variant="secondary" size="icon" aria-label="Día anterior" onClick={onPrevious}>
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        <Button variant="secondary" size="icon" aria-label="Día siguiente" onClick={onNext}>
          <ChevronRight className="size-4" aria-hidden />
        </Button>
        <Button variant={isToday ? 'soft' : 'secondary'} onClick={onToday} disabled={isToday}>
          Hoy
        </Button>
      </div>
      <p className="min-w-44 text-lg font-semibold text-ink first-letter:uppercase" aria-live="polite">
        {capitalize(longDate(date))}
      </p>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <label htmlFor="date" className="sr-only">
          Ir a una fecha
        </label>
        <Input id="date" type="date" value={date} onChange={(event) => onDate(event.target.value)} className="w-40" />
        <Select label="Profesional" value={professionalId} onChange={onProfessional} options={professionalOptions} className="w-60" />
        {children}
      </div>
    </div>
  );
}
