import { Inject, Injectable } from '@nestjs/common';
import { SCHEDULING_CLIENT } from '@/shared/infrastructure/constants/http.module.constants';
import { UpstreamClient } from '@/shared/infrastructure/http/upstreamClient';
import { DirectoryUser, UsersDirectoryPort } from '../../domain/ports/usersDirectory.port';

@Injectable()
export class UsersDirectoryHttpService extends UsersDirectoryPort {
  constructor(@Inject(SCHEDULING_CLIENT) private readonly schedule: UpstreamClient) {
    super();
  }

  users(): Promise<DirectoryUser[]> {
    return this.schedule.get<DirectoryUser[]>('/api/v1/users', undefined, 'service');
  }

  verifyAccessCode(userId: string | undefined, code: string): Promise<DirectoryUser> {
    return this.schedule.post<DirectoryUser>('/api/v1/users/verify-access-code', { userId, code }, 'service');
  }
}
