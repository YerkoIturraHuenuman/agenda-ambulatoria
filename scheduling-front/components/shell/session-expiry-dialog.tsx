import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { useRetained } from '@/hooks/use-retained';
import { countdown } from '@/utils/session';
import { Button } from '../ui/button';

interface Props {
  open: boolean;
  remaining: number;
  renewing: boolean;
  failed: boolean;
  onRenew: () => void;
  onExit: () => void;
}

export function SessionExpiryDialog({ open, onRenew, onExit, ...state }: Props) {
  const { remaining, renewing, failed } = useRetained(state, open);
  return (
    <AlertDialog.Root open={open}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="sheet-overlay fixed inset-0 z-[80] bg-brand-900/35" />
        <AlertDialog.Content
          onEscapeKeyDown={(event) => event.preventDefault()}
          className="dialog-content fixed top-1/2 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-card border border-line bg-surface p-6 shadow-pop focus:outline-none"
        >
          <AlertDialog.Title className="text-lg font-semibold text-ink">Tu sesión está por vencer</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-ink-2">
            Se cerrará en <span className="font-semibold tabular-nums text-ink">{countdown(remaining)}</span>. Si quieres seguir trabajando, renueva la sesión.
          </AlertDialog.Description>
          {failed && (
            <p role="alert" className="mt-3 text-sm text-bad-600">
              No pudimos renovarla. Intenta de nuevo.
            </p>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" onClick={onExit}>
              Salir
            </Button>
            <Button variant="primary" loading={renewing} onClick={onRenew} autoFocus>
              Renovar sesión
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
