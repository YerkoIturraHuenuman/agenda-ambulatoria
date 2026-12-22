import { TURNSTILE_SCRIPT_URL } from '@/constants/turnstile.constants';
import type { Turnstile } from '@/types/turnstile.types';

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

export function loadTurnstile(onReady: (turnstile: Turnstile) => void): () => void {
  if (window.turnstile) {
    onReady(window.turnstile);
    return () => undefined;
  }
  const existing = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SCRIPT_URL}"]`);
  const script = existing ?? document.createElement('script');
  const handleLoad = () => window.turnstile && onReady(window.turnstile);
  script.addEventListener('load', handleLoad);
  if (!existing) {
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    document.head.appendChild(script);
  }
  return () => script.removeEventListener('load', handleLoad);
}
