'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ACCESSIBILITY_STORAGE_KEY, DEFAULT_TEXT_LEVEL } from '@/constants/accessibility.constants';
import { clampLevel } from '@/utils/accessibility';

interface Accessibility {
  textLevel: number;
  highContrast: boolean;
  reduceMotion: boolean;
  setTextLevel: (level: number) => void;
  setHighContrast: (value: boolean) => void;
  setReduceMotion: (value: boolean) => void;
  reset: () => void;
}

export const useAccessibility = create<Accessibility>()(
  persist(
    (set) => ({
      textLevel: DEFAULT_TEXT_LEVEL,
      highContrast: false,
      reduceMotion: false,
      setTextLevel: (level) => set({ textLevel: clampLevel(level) }),
      setHighContrast: (highContrast) => set({ highContrast }),
      setReduceMotion: (reduceMotion) => set({ reduceMotion }),
      reset: () => set({ textLevel: DEFAULT_TEXT_LEVEL, highContrast: false, reduceMotion: false }),
    }),
    { name: ACCESSIBILITY_STORAGE_KEY, skipHydration: true },
  ),
);
