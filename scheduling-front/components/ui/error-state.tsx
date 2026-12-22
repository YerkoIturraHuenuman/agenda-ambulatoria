import { TriangleAlert } from 'lucide-react';
import { Button } from './button';

interface Props {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: Props) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-bad-50 text-bad-600">
        <TriangleAlert className="size-6" aria-hidden />
      </span>
      <div className="max-w-sm">
        <h3 className="font-semibold text-ink">No pudimos cargar esto</h3>
        <p className="mt-1 text-sm text-ink-2">{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}
