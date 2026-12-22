'use client';

import { useEffect, useRef } from 'react';

export function useRetained<T>(value: T, open: boolean): T {
  const last = useRef(value);
  useEffect(() => {
    if (open) last.current = value;
  });
  return open ? value : last.current;
}
