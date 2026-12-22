'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { ALL_LIVE_KEYS, INVALIDATIONS, RECONNECT_DELAYS_MS } from '@/constants/live-changes.constants';
import { getAuthToken, notifyUnauthorized } from '@/utils/auth-token';
import { streamEvents } from '@/services/event-stream';
import { ApiError } from '@/services/http-client';
import { describeChange, type ChangeEvent } from '@/utils/live-changes';
import { useNotify } from './use-notify';

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

export function useLiveChanges(userId: string | undefined) {
  const queryClient = useQueryClient();
  const notify = useNotify();

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    const { signal } = controller;

    const invalidate = (keys: string[][]) => keys.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }));

    const handle = (event: ChangeEvent) => {
      if (event.actor.id === userId) return;
      invalidate(INVALIDATIONS[event.type] ?? ALL_LIVE_KEYS);
      const notice = describeChange(event);
      if (notice) notify.success(notice.title, { description: notice.description, action: notice.action, duration: 8000 });
    };

    const run = async () => {
      let attempt = 0;
      let reconnected = false;
      while (!signal.aborted) {
        const token = getAuthToken();
        if (!token) return;
        try {
          await streamEvents({
            token,
            signal,
            onOpen: () => {
              attempt = 0;
              if (reconnected) invalidate(ALL_LIVE_KEYS);
              reconnected = true;
            },
            onEvent: handle,
          });
        } catch (error) {
          if (signal.aborted) return;
          if (error instanceof ApiError && error.status === 401) {
            notifyUnauthorized();
            return;
          }
        }
        await wait(RECONNECT_DELAYS_MS[Math.min(attempt++, RECONNECT_DELAYS_MS.length - 1)], signal);
      }
    };

    void run();
    return () => controller.abort();
  }, [userId]);
}
