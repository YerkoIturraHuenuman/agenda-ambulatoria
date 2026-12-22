'use client';

import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { RESUME_EVENTS, SESSION_TICK_MS, SESSION_WARNING_SECONDS } from '@/constants/session-expiry.constants';
import { refreshSessionAction } from '@/services/auth/auth.actions';
import { getAuthToken } from '@/utils/auth-token';
import { unwrap } from '@/utils/action-result';
import { secondsLeft } from '@/utils/session';
import { useSession } from './use-session';

export function useSessionExpiry(exit: () => void) {
  const { token, expiresAt, renew } = useSession();
  const [now, setNow] = useState(() => Date.now());

  const renewal = useMutation({
    mutationFn: async () => unwrap(await refreshSessionAction(getAuthToken())),
    onSuccess: (session) => renew(session.token, session.expiresIn),
  });

  useEffect(() => {
    if (!token) return;
    const check = () => setNow(Date.now());
    check();
    const timer = setInterval(check, SESSION_TICK_MS);
    for (const name of RESUME_EVENTS) window.addEventListener(name, check);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      for (const name of RESUME_EVENTS) window.removeEventListener(name, check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [token]);

  const remaining = secondsLeft(expiresAt, now);
  const expired = Boolean(token) && (remaining === null || remaining <= 0);

  useEffect(() => {
    if (expired) exit();
  }, [expired, exit]);

  return {
    warning: Boolean(token) && remaining !== null && remaining > 0 && remaining <= SESSION_WARNING_SECONDS,
    remaining: remaining ?? 0,
    renewing: renewal.isPending,
    renewFailed: renewal.isError,
    renew: () => renewal.mutate(),
  };
}
