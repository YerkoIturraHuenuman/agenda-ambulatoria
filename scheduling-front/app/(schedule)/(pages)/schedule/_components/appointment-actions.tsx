import * as Menu from '@radix-ui/react-dropdown-menu';
import { Ellipsis } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { AppointmentAction } from '../../../_utils/transitions';

interface Props {
  patient: string;
  actions: AppointmentAction[];
  disabled: boolean;
  onChoose: (action: AppointmentAction) => void;
}

export function AppointmentActions({ patient, actions, disabled, onChoose }: Props) {
  if (actions.length === 0) return <span className="size-8" aria-hidden />;
  return (
    <Menu.Root>
      <Menu.Trigger
        disabled={disabled}
        aria-label={`Registrar cambio de estado de ${patient}`}
        className="grid size-8 place-items-center rounded-control text-ink-3 transition-[background-color,color,transform] duration-150 active:scale-95 disabled:opacity-50 data-[state=open]:bg-brand-100 data-[state=open]:text-brand-700 [@media(hover:hover)]:hover:bg-brand-50 [@media(hover:hover)]:hover:text-brand-700"
      >
        <Ellipsis className="size-5" aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={6} className="pop-content z-[60] min-w-56 rounded-card border border-line bg-surface p-1.5 shadow-pop">
          {actions.map((action, position) => (
            <div key={action.status}>
              {action.danger && position > 0 && !actions[position - 1].danger && <Menu.Separator className="my-1 h-px bg-line" />}
              <Menu.Item
                onSelect={() => onChoose(action)}
                className={cn(
                  'flex cursor-pointer items-center rounded-lg px-2.5 py-2 text-sm outline-none',
                  action.danger ? 'text-bad-600 data-[highlighted]:bg-bad-50' : 'text-ink data-[highlighted]:bg-brand-50 data-[highlighted]:text-brand-800',
                )}
              >
                {action.label}
              </Menu.Item>
            </div>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
