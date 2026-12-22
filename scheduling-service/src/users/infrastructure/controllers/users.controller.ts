import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Roles, ServiceOnly } from '@/shared/infrastructure/interceptors/guards/roles.decorator';
import { VerifyAccessCodeBody } from '../../application/dto/verifyAccessCode.body';
import { ListUsersUseCase } from '../../application/useCases/listUsers.useCase';
import { VerifyAccessCodeUseCase } from '../../application/useCases/verifyAccessCode.useCase';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly listUsers: ListUsersUseCase,
    private readonly verifyAccessCode: VerifyAccessCodeUseCase,
  ) {}

  @Get()
  @Roles('secretary', 'manager', 'service')
  @ApiOperation({ summary: 'Active staff with their role' })
  list() {
    return this.listUsers.execute();
  }

  @Post('verify-access-code')
  @ServiceOnly()
  @HttpCode(200)
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({ summary: 'Checks a staff code against its stored hash and returns the user' })
  verify(@Body() body: VerifyAccessCodeBody) {
    return this.verifyAccessCode.execute(body.userId, body.code);
  }
}
