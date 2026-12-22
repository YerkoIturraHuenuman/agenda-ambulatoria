import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { TokenPort } from '../../../application/ports/token.port';
import { ACTOR_REQUEST_KEY, BEARER_PREFIX, IS_PUBLIC_KEY } from '../../constants/token.constants';
import { ForeignCenterError, InvalidTokenError } from '../../errors/tokenErrors';
import { rememberToken } from '../middlewares/requestContext.middleware';

@Injectable()
export class BearerAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: TokenPort,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const header = request.headers.authorization;
    if (typeof header !== 'string' || !header.startsWith(BEARER_PREFIX)) throw new InvalidTokenError();

    const token = header.slice(BEARER_PREFIX.length).trim();
    const actor = this.tokens.verify(token);
    const requested: unknown[] = [request.query?.centerId, request.body?.centerId];
    if (requested.some((centerId) => centerId !== undefined && centerId !== actor.centerId)) throw new ForeignCenterError();
    (request as unknown as Record<string, unknown>)[ACTOR_REQUEST_KEY] = actor;
    rememberToken(token);
    return true;
  }
}
