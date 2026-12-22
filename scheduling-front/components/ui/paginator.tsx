import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './button';

interface Props {
  total: number;
  singular: string;
  plural: string;
  page: number;
  pages: number;
  onPrevious: () => void;
  onNext: () => void;
}

export function Paginator({ total, singular, plural, page, pages, onPrevious, onNext }: Props) {
  return (
    <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm text-ink-2">
      <span>
        {total} {total === 1 ? singular : plural} · página {page} de {pages}
      </span>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" disabled={page <= 1} onClick={onPrevious}>
          <ChevronLeft className="size-4" aria-hidden />
          Anterior
        </Button>
        <Button variant="secondary" size="sm" disabled={page >= pages} onClick={onNext}>
          Siguiente
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}
