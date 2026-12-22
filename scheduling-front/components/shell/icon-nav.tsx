import type { NavigationItem } from '@/utils/navigation';
import { ICONS } from '../../constants/icon-nav.constants';

export function IconNav({ name, className }: { name: NavigationItem['icon']; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} aria-hidden />;
}
