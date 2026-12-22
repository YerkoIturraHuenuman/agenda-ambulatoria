'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { NotificationAction } from '@/utils/notifications';
import { useNotifications } from './use-notifications';

interface Options {
  description?: string;
  action?: NotificationAction;
  duration?: number;
}

export function useNotify() {
  const router = useRouter();
  const add = useNotifications((state) => state.add);

  const show = (kind: 'success' | 'error', title: string, options: Options = {}) => {
    add({ id: crypto.randomUUID(), kind, title, description: options.description, action: options.action, at: Date.now() });
    const content = {
      description: options.description,
      duration: options.duration,
      action: options.action && { label: options.action.label, onClick: () => router.push(options.action!.href) },
    };
    if (kind === 'error') toast.error(title, content);
    else toast.success(title, content);
  };

  return {
    success: (title: string, options?: Options) => show('success', title, options),
    error: (title: string, options?: Options) => show('error', title, options),
  };
}
