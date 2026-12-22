'use client';

import { ErrorState } from '@/components/ui/error-state';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="grid min-h-dvh place-items-center">
      <ErrorState message="Algo falló al mostrar esta pantalla. Puedes intentar de nuevo." onRetry={reset} />
    </div>
  );
}
