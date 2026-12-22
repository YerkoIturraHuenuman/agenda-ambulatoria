import type { LucideIcon } from 'lucide-react';
import type { Role } from '@/utils/navigation';

export interface Panel {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  roles: Role[];
}
