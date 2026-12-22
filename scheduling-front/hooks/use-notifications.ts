'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { NOTIFICATIONS_LIMIT, NOTIFICATIONS_STORAGE_KEY } from '@/constants/notifications.constants';
import { pushNotification, type NotificationItem } from '@/utils/notifications';

interface Notifications {
  items: NotificationItem[];
  unread: number;
  add: (item: NotificationItem) => void;
  markRead: () => void;
  clear: () => void;
}

export const useNotifications = create<Notifications>()(
  persist(
    (set) => ({
      items: [],
      unread: 0,
      add: (item) => set((state) => ({ items: pushNotification(state.items, item, NOTIFICATIONS_LIMIT), unread: Math.min(state.unread + 1, NOTIFICATIONS_LIMIT) })),
      markRead: () => set({ unread: 0 }),
      clear: () => set({ items: [], unread: 0 }),
    }),
    { name: NOTIFICATIONS_STORAGE_KEY, skipHydration: true },
  ),
);
