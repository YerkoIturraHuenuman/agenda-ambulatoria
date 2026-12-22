import type { Role } from '@/utils/navigation';

export interface User {
  id: string;
  name: string;
  role: Role;
  centerId: string;
}

export interface Center {
  id: string;
  name: string;
}

export interface Specialty {
  code: number;
  name: string;
}

export interface AppContext {
  users: User[];
  centers: Center[];
  specialties: Specialty[];
  now: { now: string; date: string };
}
