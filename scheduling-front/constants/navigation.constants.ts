import type { NavigationItem } from '../utils/navigation';

export const NAVIGATION: NavigationItem[] = [
  { href: '/schedule', label: 'Agenda del día', icon: 'schedule', roles: ['secretary', 'manager'] },
  { href: '/slots', label: 'Cupos liberados', icon: 'slots', roles: ['secretary', 'manager'] },
  { href: '/reminders', label: 'Recordatorios', icon: 'reminders', roles: ['secretary', 'manager'] },
  { href: '/dashboard', label: 'Panel de recuperación', icon: 'dashboard', roles: ['manager'] },
];
