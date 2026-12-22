import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '@/shared/infrastructure/config/env';
import { UpstreamError } from '@/shared/infrastructure/http/upstreamClient';
import { HumanVerificationFailedError } from '../../domain/errors/humanVerificationFailed.error';
import { HumanVerificationPort } from '../../domain/ports/humanVerification.port';
import { TURNSTILE_SERVICE_NAME, TURNSTILE_TIMEOUT_MS, TURNSTILE_VERIFY_URL } from '../constants/turnstile.constants';

@Injectable()
export class TurnstileService extends HumanVerificationPort {
  constructor(private readonly config: ConfigService<Env, true>) {
    super();
  }

  async verify(captchaToken: string | undefined): Promise<void> {
    const secretKey = this.config.get('TURNSTILE_SECRET_KEY', { infer: true });
    if (!secretKey) return;
    if (!captchaToken) throw new HumanVerificationFailedError();
    if (!(await this.isHuman(secretKey, captchaToken))) throw new HumanVerificationFailedError();
  }

  private async isHuman(secretKey: string, captchaToken: string): Promise<boolean> {
    try {
      const response = await fetch(TURNSTILE_VERIFY_URL, {
        method: 'POST',
        body: new URLSearchParams({ secret: secretKey, response: captchaToken }),
        signal: AbortSignal.timeout(TURNSTILE_TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`status ${response.status}`);
      const outcome = (await response.json()) as { success?: boolean };
      return outcome.success === true;
    } catch {
      throw new UpstreamError(TURNSTILE_SERVICE_NAME, 'red', null, null);
    }
  }
}
