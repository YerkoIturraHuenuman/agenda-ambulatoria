export interface DirectoryUser {
  id: string;
  name: string;
  role: string;
  centerId: string;
}

export abstract class UsersDirectoryPort {
  abstract users(): Promise<DirectoryUser[]>;
  abstract verifyAccessCode(userId: string | undefined, code: string): Promise<DirectoryUser>;
}
