import { Module } from '@nestjs/common';
import { CreateSessionUseCase } from './application/useCases/createSession.useCase';
import { RefreshSessionUseCase } from './application/useCases/refreshSession.useCase';
import { ListLoginUsersUseCase } from './application/useCases/listLoginUsers.useCase';
import { HumanVerificationPort } from './domain/ports/humanVerification.port';
import { TurnstileService } from './infrastructure/services/turnstile.service';
import { UsersDirectoryPort } from './domain/ports/usersDirectory.port';
import { AuthController } from './infrastructure/controllers/auth.controller';
import { UsersDirectoryHttpService } from './infrastructure/services/usersDirectoryHttp.service';

@Module({
  controllers: [AuthController],
  providers: [
    CreateSessionUseCase,
    ListLoginUsersUseCase,
    RefreshSessionUseCase,
    { provide: UsersDirectoryPort, useClass: UsersDirectoryHttpService },
    { provide: HumanVerificationPort, useClass: TurnstileService },
  ],
})
export class AuthModule {}
