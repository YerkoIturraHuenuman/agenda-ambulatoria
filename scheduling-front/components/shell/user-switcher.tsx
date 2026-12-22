import * as Menu from '@radix-ui/react-dropdown-menu';
import { ChevronsUpDown, LogOut } from 'lucide-react';
import type { User } from '@/types/catalogs.types';
import { initials, shortName, roleLabel } from '@/utils/users';

interface Props {
  current: User;
  onExit: () => void;
}

export function UserSwitcher({ current, onExit }: Props) {
  return (
    <Menu.Root>
      <Menu.Trigger className="flex items-center gap-3 rounded-control border border-line bg-surface py-1.5 pr-2.5 pl-1.5 text-left transition-[border-color,background-color] duration-150 [@media(hover:hover)]:hover:border-brand-300 data-[state=open]:border-brand-400">
        <Avatar name={current.name} />
        <span className="hidden min-w-0 sm:block">
          <span className="block truncate text-sm font-medium text-ink">{shortName(current.name)}</span>
          <span className="block text-xs text-ink-3">{roleLabel(current.role)}</span>
        </span>
        <ChevronsUpDown className="size-4 text-ink-3" aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={8} className="pop-content z-[60] min-w-56 rounded-card border border-line bg-surface p-1.5 shadow-pop">
          <Menu.Label className="px-2.5 py-1.5 text-xs font-medium text-ink-3">Sesión de {shortName(current.name)}</Menu.Label>
          <Menu.Item
            onSelect={onExit}
            className="flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-ink outline-none data-[highlighted]:bg-brand-50"
          >
            <LogOut className="size-4 text-ink-3" aria-hidden />
            Cerrar sesión
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

export function Avatar({ name }: { name: string }) {
  return (
    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800">
      {initials(name)}
    </span>
  );
}
