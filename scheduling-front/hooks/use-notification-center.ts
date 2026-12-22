'use client';

import { useEffect, useRef, useState } from 'react';
import { useNotifications } from './use-notifications';

export function useNotificationCenter() {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const container = useRef<HTMLDivElement>(null);
  const { items, unread, markRead, clear } = useNotifications();

  useEffect(() => {
    void useNotifications.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (!open) return;
    markRead();
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 30_000);
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    const onPointer = (event: PointerEvent) => {
      if (container.current && !container.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      clearInterval(tick);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open, markRead, items.length]);

  return { open, toggle: () => setOpen((wasOpen) => !wasOpen), close: () => setOpen(false), container, items, unread: open ? 0 : unread, now, clear };
}
