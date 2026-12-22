export function parseLocalDateTime(isoText: string): Date {
  const normalized = isoText.trim().replace(' ', 'T');
  const withSeconds = normalized.length === 16 ? `${normalized}:00` : normalized;
  return new Date(`${withSeconds}Z`);
}

export function toLocalIso(date: Date): string {
  return date.toISOString().slice(0, 19);
}

export function toLocalDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}
