'use client';

import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { readTurnstileSiteKeyAction } from '@/services/auth/turnstile.actions';
import { loadTurnstile } from '@/utils/turnstile';

export function useTurnstile() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [token, setToken] = useState('');
  const widgetId = useRef<string | null>(null);
  const siteKey = useQuery({ queryKey: ['turnstile', 'site-key'], queryFn: () => readTurnstileSiteKeyAction(), staleTime: Infinity });

  useEffect(() => {
    if (!container || !siteKey.data) return;
    const stopLoading = loadTurnstile((turnstile) => {
      widgetId.current = turnstile.render(container, {
        sitekey: siteKey.data,
        language: 'es',
        size: 'flexible',
        callback: setToken,
        'expired-callback': () => setToken(''),
        'error-callback': () => setToken(''),
      });
    });
    return () => {
      stopLoading();
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [container, siteKey.data]);

  const reset = useCallback(() => {
    setToken('');
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, []);

  return {
    containerRef: setContainer,
    token,
    enabled: Boolean(siteKey.data),
    ready: !siteKey.isPending && (!siteKey.data || Boolean(token)),
    reset,
  };
}
