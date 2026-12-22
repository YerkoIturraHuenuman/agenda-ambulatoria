import { Module } from '@nestjs/common';
import { AccessCodeHasherPort } from '@/shared/application/ports/accessCodeHasher.port';
import { ScryptAccessCodeHasher } from '@/shared/infrastructure/services/scryptAccessCodeHasher';
import { ListUsersUseCase } from './application/useCases/listUsers.useCase';
import { VerifyAccessCodeUseCase } from './application/useCases/verifyAccessCode.useCase';
import { UsersRepositoryPort } from './domain/ports/usersRepository.port';
import { UsersController } from './infrastructure/controllers/users.controller';
import { UsersRepository } from './infrastructure/repositories/users.repository';

@Module({
  controllers: [UsersController],
  providers: [
    ListUsersUseCase,
    VerifyAccessCodeUseCase,
    { provide: UsersRepositoryPort, useClass: UsersRepository },
    { provide: AccessCodeHasherPort, useClass: ScryptAccessCodeHasher },
  ],
})
export class UsersModule {}
