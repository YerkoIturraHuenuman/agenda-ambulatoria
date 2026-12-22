import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { SessionClaims } from '../../../application/dto/sessionClaims';
import { ACTOR_REQUEST_KEY } from '../../constants/token.constants';

export const CurrentActor = createParamDecorator(
  (_data: unknown, context: ExecutionContext): SessionClaims => context.switchToHttp().getRequest()[ACTOR_REQUEST_KEY],
);
