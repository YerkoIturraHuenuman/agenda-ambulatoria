'use client';

import { Toaster as Sonner } from 'sonner';
import { TOAST_MOBILE_OFFSET, TOAST_OFFSET } from '@/constants/notifications.constants';

export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      closeButton
      style={{ pointerEvents: 'auto' }}
      offset={TOAST_OFFSET}
      mobileOffset={TOAST_MOBILE_OFFSET}
      toastOptions={{
        classNames: {
          toast: '!rounded-card !border-line !bg-surface !text-ink !shadow-pop',
          description: '!text-ink-2',
        },
      }}
    />
  );
}
