import { Injectable } from '@nestjs/common';
import { DirectoryUser, UsersDirectoryPort } from '../../domain/ports/usersDirectory.port';

@Injectable()
export class ListLoginUsersUseCase {
  constructor(private readonly directory: UsersDirectoryPort) {}

  async execute(): Promise<DirectoryUser[]> {
    const users = await this.directory.users();
    return users.map(({ id, name, role, centerId }) => ({ id, name, role, centerId }));
  }
}
