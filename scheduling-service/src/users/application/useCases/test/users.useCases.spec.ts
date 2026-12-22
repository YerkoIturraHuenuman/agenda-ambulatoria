import { AccessCodeHasherPort } from '@/shared/application/ports/accessCodeHasher.port';
import { InvalidAccessCodeError } from '../../../domain/errors/userErrors';
import { UsersRepositoryPort } from '../../../domain/ports/usersRepository.port';
import { ListUsersUseCase } from '../listUsers.useCase';
import { VerifyAccessCodeUseCase } from '../verifyAccessCode.useCase';

const camila = { id: 'USR-01', name: 'Camila Rojas', role: 'secretary' };
const patricia = { id: 'USR-03', name: 'Patricia Vidal', role: 'manager' };

describe('users use cases', () => {
  const hasher = { verify: jest.fn(async (code: string, hash: string | null) => hash !== null && hash === `hash-${code}`) } as unknown as AccessCodeHasherPort;

  it('lists the active users', async () => {
    const users = { listActive: jest.fn().mockResolvedValue([camila]) } as unknown as UsersRepositoryPort;
    expect(await new ListUsersUseCase(users).execute()).toEqual([camila]);
  });

  it('verifies the code of a given user', async () => {
    const users = {
      findCredentials: jest.fn(async (id: string) => (id === 'USR-01' ? { user: camila, accessCodeHash: 'hash-123456' } : null)),
    } as unknown as UsersRepositoryPort;
    const useCase = new VerifyAccessCodeUseCase(users, hasher);
    expect(await useCase.execute('USR-01', '123456')).toEqual(camila);
    await expect(useCase.execute('USR-01', '000000')).rejects.toBeInstanceOf(InvalidAccessCodeError);
    await expect(useCase.execute('USR-99', '123456')).rejects.toBeInstanceOf(InvalidAccessCodeError);
  });

  it('finds the user by code alone', async () => {
    const users = {
      listCredentials: jest.fn().mockResolvedValue([
        { user: camila, accessCodeHash: 'hash-123456' },
        { user: patricia, accessCodeHash: 'hash-987654' },
      ]),
    } as unknown as UsersRepositoryPort;
    const useCase = new VerifyAccessCodeUseCase(users, hasher);
    expect(await useCase.execute(undefined, '987654')).toEqual(patricia);
    await expect(useCase.execute(undefined, '111111')).rejects.toBeInstanceOf(InvalidAccessCodeError);
  });
});
