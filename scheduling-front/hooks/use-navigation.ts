'use client';

import { usePathname } from 'next/navigation';
import { navigation, type Role } from '@/utils/navigation';

export function useNavigation(role: Role | undefined) {
  const route = usePathname();
  return navigation(role).map((item) => ({ ...item, active: route === item.href || route.startsWith(`${item.href}/`) }));
}
