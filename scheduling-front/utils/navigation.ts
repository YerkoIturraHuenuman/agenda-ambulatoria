import { NAVIGATION } from '../constants/navigation.constants';

export type Role = 'secretary' | 'manager';

export interface NavigationItem {
  href: string;
  label: string;
  icon: 'schedule' | 'slots' | 'reminders' | 'dashboard';
  roles: Role[];
}

export const navigation = (role: Role | undefined): NavigationItem[] =>
  role ? NAVIGATION.filter((item) => item.roles.includes(role)) : [];
