import Link from 'next/link';
import { cn } from '@/utils/cn';
import type { NavigationItem } from '@/utils/navigation';
import { IconNav } from './icon-nav';

interface Props {
  item: NavigationItem & { active: boolean };
  compact?: boolean;
}

export function NavLink({ item, compact }: Props) {
  return (
    <Link
      href={item.href}
      aria-current={item.active ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3 rounded-control px-3 text-sm font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.98]',
        compact ? 'h-9 whitespace-nowrap' : 'h-10',
        item.active ? 'bg-brand-100 text-brand-800' : 'text-ink-2 [@media(hover:hover)]:hover:bg-brand-50 [@media(hover:hover)]:hover:text-brand-700',
      )}
    >
      <IconNav name={item.icon} className="size-[1.125rem] shrink-0" />
      {item.label}
    </Link>
  );
}
