import type { User } from './catalogs.types';

export interface Session {
  token: string;
  expiresIn: number;
  user: User;
}
