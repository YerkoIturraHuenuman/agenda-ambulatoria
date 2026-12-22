import { Injectable } from '@nestjs/common';
import { TokenPort } from '@/shared/application/ports/token.port';
import { HumanVerificationPort } from '../../domain/ports/humanVerification.port';
import { UsersDirectoryPort } from '../../domain/ports/usersDirectory.port';
import { CreateSessionBody, SessionDto } from '../dto/createSession.body';

@Injectable()
export class CreateSessionUseCase {
  constructor(
    private readonly directory: UsersDirectoryPort,
    private readonly tokens: TokenPort,
    private readonly humanVerification: HumanVerificationPort,
  ) {}

  async execute({ userId, code, captchaToken }: CreateSessionBody): Promise<SessionDto> {
    await this.humanVerification.verify(captchaToken);
    const user = await this.directory.verifyAccessCode(userId, code);
    const { token, expiresIn } = this.tokens.sign({ sub: user.id, name: user.name, role: user.role, centerId: user.centerId });
    return { token, expiresIn, user: { id: user.id, name: user.name, role: user.role, centerId: user.centerId } };
  }
}
