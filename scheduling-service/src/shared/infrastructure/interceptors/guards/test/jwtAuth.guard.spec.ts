import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TokenVerifierPort } from '../../../../application/ports/tokenVerifier.port';
import { ACTOR_REQUEST_KEY, IS_PUBLIC_KEY, ROLES_KEY } from '../../../constants/token.constants';
import { ForbiddenRoleError, InvalidTokenError } from '../../../errors/tokenErrors';
import { JwtAuthGuard } from '../jwtAuth.guard';

const claims = { sub: 'USR-01', name: 'Camila', role: 'secretary', centerId: 'CEN-01' };

const build = (metadata: Record<string, unknown>, authorization?: string, role = 'secretary') => {
  const reflector = { getAllAndOverride: (key: string) => metadata[key] } as unknown as Reflector;
  const tokens = { verify: jest.fn().mockReturnValue({ ...claims, role }) } as unknown as TokenVerifierPort;
  const request: Record<string, unknown> = { headers: { authorization } };
  const context = {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { guard: new JwtAuthGuard(reflector, tokens), context, request, tokens };
};

describe('JwtAuthGuard', () => {
  it('lets public routes through without a token', () => {
    expect(build({ [IS_PUBLIC_KEY]: true }).guard.canActivate(build({}).context)).toBe(true);
  });

  it('rejects a missing or malformed header', () => {
    expect(() => build({}).guard.canActivate(build({}).context)).toThrow(InvalidTokenError);
    const { guard, context } = build({}, 'Basic abc');
    expect(() => guard.canActivate(context)).toThrow(InvalidTokenError);
  });

  it('stores the actor when the role is allowed', () => {
    const { guard, context, request, tokens } = build({}, 'Bearer token-1');
    expect(guard.canActivate(context)).toBe(true);
    expect(tokens.verify).toHaveBeenCalledWith('token-1');
    expect(request[ACTOR_REQUEST_KEY]).toMatchObject({ sub: 'USR-01' });
  });

  it('rejects a role outside the route roles and the service role by default', () => {
    const manager = build({ [ROLES_KEY]: ['manager'] }, 'Bearer t');
    expect(() => manager.guard.canActivate(manager.context)).toThrow(ForbiddenRoleError);
    const service = build({}, 'Bearer t', 'service');
    expect(() => service.guard.canActivate(service.context)).toThrow(ForbiddenRoleError);
    const allowedService = build({ [ROLES_KEY]: ['service'] }, 'Bearer t', 'service');
    expect(allowedService.guard.canActivate(allowedService.context)).toBe(true);
  });
});
