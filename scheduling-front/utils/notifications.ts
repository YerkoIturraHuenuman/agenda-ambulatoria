export interface NotificationAction {
  label: string;
  href: string;
}

export interface NotificationItem {
  id: string;
  kind: 'success' | 'error';
  title: string;
  description?: string;
  action?: NotificationAction;
  at: number;
}

export function elapsed(at: number, now: number): string {
  const seconds = Math.max(0, Math.round((now - at) / 1000));
  if (seconds < 45) return 'ahora';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  return `hace ${Math.round(hours / 24)} d`;
}

export function pushNotification(items: NotificationItem[], item: NotificationItem, limit: number): NotificationItem[] {
  return [item, ...items].slice(0, limit);
}
