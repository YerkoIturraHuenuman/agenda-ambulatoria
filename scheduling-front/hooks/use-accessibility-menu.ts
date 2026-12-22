'use client';

import { useEffect, useRef, useState } from 'react';
import { DEFAULT_TEXT_LEVEL, TEXT_LEVEL_LABELS, TEXT_SCALES } from '@/constants/accessibility.constants';
import { scalePercent } from '@/utils/accessibility';
import { useAccessibility } from './use-accessibility';

export function useAccessibilityMenu() {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const accessibility = useAccessibility();

  useEffect(() => {
    void useAccessibility.persist.rehydrate();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${scalePercent(accessibility.textLevel)}%`;
    if (accessibility.highContrast) root.dataset.contrast = 'high';
    else delete root.dataset.contrast;
    if (accessibility.reduceMotion) root.dataset.motion = 'reduce';
    else delete root.dataset.motion;
  }, [accessibility.textLevel, accessibility.highContrast, accessibility.reduceMotion]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    const onPointer = (event: PointerEvent) => {
      if (container.current && !container.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return {
    open,
    toggle: () => setOpen((wasOpen) => !wasOpen),
    container,
    textLevel: accessibility.textLevel,
    textLabel: TEXT_LEVEL_LABELS[accessibility.textLevel],
    percent: scalePercent(accessibility.textLevel),
    canShrink: accessibility.textLevel > 0,
    canGrow: accessibility.textLevel < TEXT_SCALES.length - 1,
    shrink: () => accessibility.setTextLevel(accessibility.textLevel - 1),
    grow: () => accessibility.setTextLevel(accessibility.textLevel + 1),
    highContrast: accessibility.highContrast,
    toggleContrast: () => accessibility.setHighContrast(!accessibility.highContrast),
    reduceMotion: accessibility.reduceMotion,
    toggleMotion: () => accessibility.setReduceMotion(!accessibility.reduceMotion),
    modified: accessibility.textLevel !== DEFAULT_TEXT_LEVEL || accessibility.highContrast || accessibility.reduceMotion,
    reset: accessibility.reset,
  };
}
