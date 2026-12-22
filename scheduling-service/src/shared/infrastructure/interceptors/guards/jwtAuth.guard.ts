import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { TokenVerifierPort } from '../../../application/ports/tokenVerifier.port';
import { ACTOR_REQUEST_KEY, BEARER_PREFIX, IS_PUBLIC_KEY, ROLES_KEY, USER_ROLES } from '../../constants/token.constants';
import { ForbiddenRoleError, InvalidTokenError } from '../../errors/tokenErrors';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: TokenVerifierPort,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const header = request.headers.authorization;
    if (typeof header !== 'string' || !header.startsWith(BEARER_PREFIX)) throw new InvalidTokenError();

    const claims = this.tokens.verify(header.slice(BEARER_PREFIX.length).trim());
    const allowed = this.reflector.getAllAndOverride<string[] | undefined>(ROLES_KEY, targets) ?? USER_ROLES;
    if (!allowed.includes(claims.role)) throw new ForbiddenRoleError();

    (request as unknown as Record<string, unknown>)[ACTOR_REQUEST_KEY] = claims;
    return true;
  }
}
