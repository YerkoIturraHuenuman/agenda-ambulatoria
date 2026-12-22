import { SearchX } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <EmptyState
        icon={SearchX}
        title="Esta página no existe"
        description="Puede que el enlace esté mal escrito o que ya no esté disponible."
        action={<ButtonLink href="/schedule" variant="primary">Ir a la agenda</ButtonLink>}
      />
    </div>
  );
}
