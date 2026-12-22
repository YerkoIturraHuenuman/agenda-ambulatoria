'use client';

import { useEffect, useState } from 'react';
import { useAppContext } from './use-app-context';

const SECOND_MS = 1000;
const RESUME_EVENTS = ['focus', 'pageshow', 'online'] as const;

export function useServerNow(): Date | null {
  const { now, nowFetchedAt } = useAppContext();
  const [tick, setTick] = useState(() => Date.now());

  useEffect(() => {
    if (!now) return;
    let timer: ReturnType<typeof setTimeout>;
    const update = () => setTick(Date.now());
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        update();
        schedule();
      }, SECOND_MS - (Date.now() % SECOND_MS));
    };
    const resume = () => {
      update();
      schedule();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') resume();
    };

    resume();
    document.addEventListener('visibilitychange', onVisibility);
    RESUME_EVENTS.forEach((event) => window.addEventListener(event, resume));
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      RESUME_EVENTS.forEach((event) => window.removeEventListener(event, resume));
    };
  }, [now]);

  if (!now) return null;
  const elapsed = nowFetchedAt > 0 ? tick - nowFetchedAt : 0;
  return new Date(new Date(now).getTime() + elapsed);
}
