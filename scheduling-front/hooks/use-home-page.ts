'use client';

import { PANELS } from '@/constants/home.constants';
import { useAppContext } from '@/hooks/use-app-context';

export function useHomePage() {
  const { role } = useAppContext();
  return { ready: Boolean(role), panels: role ? PANELS.filter((panel) => panel.roles.includes(role)) : [] };
}
