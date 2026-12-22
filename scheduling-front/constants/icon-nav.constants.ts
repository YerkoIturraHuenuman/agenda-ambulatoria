import { CalendarDays, ChartNoAxesCombined, MessageSquareText, Ticket } from 'lucide-react';

export const ICONS = {
  schedule: CalendarDays,
  slots: Ticket,
  reminders: MessageSquareText,
  dashboard: ChartNoAxesCombined,
} as const;
