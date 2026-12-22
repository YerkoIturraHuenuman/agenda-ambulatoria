import { CalendarDays, ChartNoAxesCombined } from 'lucide-react';
import type { Panel } from '@/types/home.types';

export const PANELS: Panel[] = [
  {
    href: '/dashboard',
    title: 'Panel de jefatura',
    description: 'Cupos liberados, cupos recuperados e historial de ofertas.',
    icon: ChartNoAxesCombined,
    roles: ['manager'],
  },
  {
    href: '/schedule',
    title: 'Panel de secretaría',
    description: 'Agenda del día, cupos liberados y recordatorios.',
    icon: CalendarDays,
    roles: ['secretary', 'manager'],
  },
];
