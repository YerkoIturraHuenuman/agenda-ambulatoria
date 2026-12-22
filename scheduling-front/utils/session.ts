export function secondsLeft(expiresAt: number | null, now: number): number | null {
  return expiresAt === null ? null : Math.ceil((expiresAt - now) / 1000);
}

export function countdown(seconds: number): string {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const rest = String(safe % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}
