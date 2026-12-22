import { User } from '../entities/user.entity';

export abstract class UsersRepositoryPort {
  abstract listActive(): Promise<User[]>;
  abstract listCredentials(): Promise<{ user: User; accessCodeHash: string | null }[]>;
  abstract findCredentials(id: string): Promise<{ user: User; accessCodeHash: string | null } | null>;
}
