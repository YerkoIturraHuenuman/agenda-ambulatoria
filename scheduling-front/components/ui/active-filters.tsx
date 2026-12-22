import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ActiveFilter {
  key: string;
  label: string;
  onRemove: () => void;
}

interface Props {
  filters: ActiveFilter[];
  className?: string;
}

export function ActiveFilters({ filters, className }: Props) {
  if (filters.length === 0) return null;
  return (
    <ul aria-label="Filtros aplicados" className={cn('flex flex-wrap items-center gap-2', className)}>
      {filters.map((filter) => (
        <li key={filter.key} className="inline-flex h-8 items-center gap-1 rounded-full border border-brand-200 bg-brand-50 pr-1 pl-3 text-[0.8125rem] font-medium text-brand-800">
          {filter.label}
          <button
            type="button"
            aria-label={`Quitar filtro: ${filter.label}`}
            onClick={filter.onRemove}
            className="grid size-6 place-items-center rounded-full transition-[background-color,transform] duration-150 active:scale-[0.92] [@media(hover:hover)]:hover:bg-brand-100"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}
