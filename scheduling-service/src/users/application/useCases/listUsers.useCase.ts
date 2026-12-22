import { Injectable } from '@nestjs/common';
import { User } from '../../domain/entities/user.entity';
import { UsersRepositoryPort } from '../../domain/ports/usersRepository.port';

@Injectable()
export class ListUsersUseCase {
  constructor(private readonly users: UsersRepositoryPort) {}
  execute(): Promise<User[]> {
    return this.users.listActive();
  }
}
