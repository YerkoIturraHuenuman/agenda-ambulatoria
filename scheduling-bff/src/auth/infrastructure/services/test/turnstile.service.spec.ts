import { ConfigService } from '@nestjs/config';
import type { Env } from '@/shared/infrastructure/config/env';
import { TurnstileService } from '../turnstile.service';

const service = (secretKey?: string) => new TurnstileService({ get: () => secretKey } as unknown as ConfigService<Env, true>);

const cloudflareAnswers = (success: boolean) => jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, json: async () => ({ success }) } as Response);

describe('TurnstileService', () => {
  afterEach(() => jest.restoreAllMocks());

  it('lets everyone in while there is no secret key configured', async () => {
    await expect(service().verify(undefined)).resolves.toBeUndefined();
  });

  it('rejects a sign-in without a captcha token', async () => {
    await expect(service('secret').verify(undefined)).rejects.toMatchObject({ code: 'HUMAN_VERIFICATION_FAILED' });
  });

  it('accepts a token that Cloudflare approves', async () => {
    cloudflareAnswers(true);
    await expect(service('secret').verify('token')).resolves.toBeUndefined();
  });

  it('rejects a token that Cloudflare refuses', async () => {
    cloudflareAnswers(false);
    await expect(service('secret').verify('token')).rejects.toMatchObject({ code: 'HUMAN_VERIFICATION_FAILED' });
  });

  it('does not let anyone in when Cloudflare cannot be reached', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
    await expect(service('secret').verify('token')).rejects.toMatchObject({ kind: 'upstream' });
  });
});
