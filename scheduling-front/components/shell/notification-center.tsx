'use client';

import Link from 'next/link';
import { Bell, CircleAlert, CircleCheck } from 'lucide-react';
import { useNotificationCenter } from '@/hooks/use-notification-center';
import { cn } from '@/utils/cn';
import { elapsed } from '@/utils/notifications';
import { Button } from '../ui/button';

export function NotificationCenter() {
  const center = useNotificationCenter();

  return (
    <div ref={center.container} className="fixed right-4 bottom-4 z-[70]">
      {center.open && (
        <section
          aria-label="Avisos recientes"
          className="anim-pop absolute right-14 bottom-0 flex max-h-[26rem] w-[min(22rem,calc(100vw-5.5rem))] origin-bottom-right flex-col overflow-hidden rounded-card border border-line bg-surface shadow-pop"
        >
          <header className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Avisos recientes</h2>
            {center.items.length > 0 && (
              <Button variant="ghost" size="sm" onClick={center.clear}>
                Limpiar
              </Button>
            )}
          </header>
          {center.items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-ink-3">Aún no hay avisos. Aquí quedarán los últimos 20.</p>
          ) : (
            <ul className="overflow-y-auto">
              {center.items.map((notification) => (
                <li key={notification.id} className="flex gap-3 border-b border-line px-4 py-3 last:border-b-0">
                  {notification.kind === 'error' ? (
                    <CircleAlert className="mt-0.5 size-4 shrink-0 text-bad-600" aria-label="Error" />
                  ) : (
                    <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok-600" aria-label="Listo" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">{notification.title}</p>
                    {notification.description && <p className="mt-0.5 text-sm text-ink-2">{notification.description}</p>}
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs text-ink-3">{elapsed(notification.at, center.now)}</span>
                      {notification.action && (
                        <Link href={notification.action.href} onClick={center.close} className="text-xs font-medium text-brand-700 underline-offset-2 hover:underline">
                          {notification.action.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      <button
        type="button"
        onClick={center.toggle}
        aria-expanded={center.open}
        aria-label={center.unread > 0 ? `Avisos recientes, ${center.unread} nuevos` : 'Avisos recientes'}
        className={cn(
          'relative grid size-11 place-items-center rounded-full border border-line bg-surface text-ink-2 shadow-pop transition-[transform,border-color] duration-150 active:scale-[0.97] [@media(hover:hover)]:hover:border-brand-300',
          center.open && 'border-brand-400 text-ink',
        )}
      >
        <Bell className="size-5" aria-hidden />
        {center.unread > 0 && (
          <span className="absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[0.6875rem] font-semibold text-white">
            {center.unread}
          </span>
        )}
      </button>
    </div>
  );
}
