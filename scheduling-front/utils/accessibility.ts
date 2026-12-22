import { TEXT_SCALES } from '@/constants/accessibility.constants';

export function clampLevel(level: number): number {
  return Math.min(TEXT_SCALES.length - 1, Math.max(0, Math.round(level)));
}

export function scalePercent(level: number): number {
  return TEXT_SCALES[clampLevel(level)];
}
