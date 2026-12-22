import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TokenPort } from '../../../../application/ports/token.port';
import { ACTOR_REQUEST_KEY, IS_PUBLIC_KEY } from '../../../constants/token.constants';
import { storage } from '../../../constants/requestContext.middleware.constants';
import { InvalidTokenError } from '../../../errors/tokenErrors';
import { currentToken } from '../../middlewares/requestContext.middleware';
import { BearerAuthGuard } from '../bearerAuth.guard';

const claims = { sub: 'USR-01', name: 'Camila', role: 'secretary', centerId: 'CEN-01' };

const build = (isPublic: boolean, authorization?: string) => {
  const reflector = { getAllAndOverride: (key: string) => (key === IS_PUBLIC_KEY ? isPublic : undefined) } as unknown as Reflector;
  const tokens = { verify: jest.fn().mockReturnValue(claims) } as unknown as TokenPort;
  const request: Record<string, unknown> = { headers: { authorization } };
  const context = {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { guard: new BearerAuthGuard(reflector, tokens), context, request, tokens };
};

describe('BearerAuthGuard', () => {
  it('lets public routes through', () => {
    const { guard, context } = build(true);
    expect(guard.canActivate(context)).toBe(true);
  });

  it('rejects a missing or malformed header', () => {
    expect(() => build(false).guard.canActivate(build(false).context)).toThrow(InvalidTokenError);
    const { guard, context } = build(false, 'Basic abc');
    expect(() => guard.canActivate(context)).toThrow(InvalidTokenError);
  });

  it('stores the actor and remembers the token for the calls to the services', () => {
    const { guard, context, request, tokens } = build(false, 'Bearer token-1');
    storage.run({ requestId: 'r1' }, () => {
      expect(guard.canActivate(context)).toBe(true);
      expect(currentToken()).toBe('token-1');
    });
    expect(tokens.verify).toHaveBeenCalledWith('token-1');
    expect(request[ACTOR_REQUEST_KEY]).toEqual(claims);
  });
});
