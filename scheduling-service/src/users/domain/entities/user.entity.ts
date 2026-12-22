export type UserRole = 'secretary' | 'manager';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  centerId: string;
}
