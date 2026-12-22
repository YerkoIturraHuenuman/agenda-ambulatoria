'use client';

import type { ReactNode } from 'react';
import { useLiveChanges } from '@/hooks/use-live-changes';
import { useSessionExpiry } from '@/hooks/use-session-expiry';
import { useShell } from '@/hooks/use-shell';
import { useServerNow } from '@/hooks/use-server-now';
import { clockDate, clockTime } from '@/utils/dates';
import { Clock } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import { ErrorState } from '../ui/error-state';
import { Logo } from '../ui/logo';
import { NavLink } from './nav-link';
import { NotificationCenter } from './notification-center';
import { SessionExpiryDialog } from './session-expiry-dialog';
import { UserPicker } from './user-picker';
import { UserSwitcher } from './user-switcher';

export function AppShell({ children }: { children: ReactNode }) {
  const shell = useShell();
  const now = useServerNow();
  useLiveChanges(shell.user?.id);
  const expiry = useSessionExpiry(shell.signOut);

  if (shell.status === 'loading') {
    return (
      <div className="grid min-h-dvh place-items-center">
        <Skeleton className="h-12 w-64" />
      </div>
    );
  }
  if (shell.status === 'choose' || !shell.user) return <UserPicker onSignIn={shell.signIn} pending={shell.signingIn} error={shell.signInMessage} />;

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface px-3 py-5 lg:flex">
        <div className="mb-6 flex flex-col gap-1.5 px-2">
          <Logo className="h-9 w-auto self-start" />
          <p className="text-xs text-ink-3">Agenda Ambulatoria</p>
        </div>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {shell.navigation.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2 border-b border-line bg-surface px-4 sm:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <Logo className="h-7 w-auto" />
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-3">
            {now && (
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-2" title="Hora del sistema">
                <Clock className="size-3.5" aria-hidden />
                Hoy {clockDate(now)} · {clockTime(now)}
              </span>
            )}
            <UserSwitcher current={shell.user} onExit={shell.signOut} />
          </div>
        </header>
        <nav aria-label="Main" className="flex gap-1 overflow-x-auto border-b border-line bg-surface px-3 py-2 lg:hidden">
          {shell.navigation.map((item) => (
            <NavLink key={item.href} item={item} compact />
          ))}
        </nav>
        <main id="content" className="mx-auto w-full max-w-[84rem] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {shell.contextFailed ? <ErrorState message={shell.messageError} onRetry={shell.retry} /> : shell.contextPending ? <Skeleton className="h-12 w-64" /> : children}
        </main>
      </div>
      <NotificationCenter />
      <SessionExpiryDialog
        open={expiry.warning}
        remaining={expiry.remaining}
        renewing={expiry.renewing}
        failed={expiry.renewFailed}
        onRenew={expiry.renew}
        onExit={shell.signOut}
      />
    </div>
  );
}
