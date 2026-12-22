import type { Role } from './navigation';

export const shortName = (name: string): string => name.replace(/\s*\(.*\)\s*$/, '').trim();

export const initials = (name: string): string =>
  shortName(name)
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

export const roleLabel = (role: Role): string => (role === 'manager' ? 'Jefatura del centro' : 'Secretaría');
