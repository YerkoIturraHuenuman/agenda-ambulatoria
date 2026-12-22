import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createPublicKey, KeyObject, verify as verifySignature } from 'node:crypto';
import { SessionClaims } from '../../application/dto/sessionClaims';
import { TokenVerifierPort } from '../../application/ports/tokenVerifier.port';
import { Env } from '../config/env';
import { JWT_ALGORITHM, JWT_AUDIENCE, JWT_ISSUER, SERVICE_ROLE } from '../constants/token.constants';
import { ExpiredTokenError, InvalidTokenError } from '../errors/tokenErrors';

const nowInSeconds = (): number => Math.floor(Date.now() / 1000);

const toKey = (publicKeyPem: string): KeyObject => createPublicKey(publicKeyPem.replace(/\\n/g, '\n'));

@Injectable()
export class JwtTokenVerifier extends TokenVerifierPort {
  private readonly keys: KeyObject[];

  constructor(config: ConfigService<Env, true>) {
    super();
    this.keys = [config.get('JWT_PUBLIC_KEY', { infer: true }), config.get('JWT_PUBLIC_KEY_PREVIOUS', { infer: true })]
      .filter((publicKeyPem): publicKeyPem is string => Boolean(publicKeyPem))
      .map(toKey);
  }

  verify(token: string, nowSeconds = nowInSeconds()): SessionClaims {
    const parts = token.split('.');
    if (parts.length !== 3) throw new InvalidTokenError();
    const [header, payload, signature] = parts;

    if (this.parse(header).alg !== JWT_ALGORITHM) throw new InvalidTokenError();
    const signed = Buffer.from(`${header}.${payload}`);
    const received = Buffer.from(signature, 'base64url');
    if (!this.keys.some((key) => verifySignature(null, signed, key, received))) throw new InvalidTokenError();

    const body = this.parse(payload);
    if (typeof body.exp !== 'number') throw new InvalidTokenError();
    if (body.exp <= nowSeconds) throw new ExpiredTokenError();
    if (body.iss !== JWT_ISSUER) throw new InvalidTokenError();
    const audience: unknown[] = Array.isArray(body.aud) ? body.aud : [body.aud];
    if (!audience.includes(JWT_AUDIENCE)) throw new InvalidTokenError();

    const { sub, name, role, centerId } = body;
    const strings = [sub, name, role].every((claim) => typeof claim === 'string' && claim.length > 0);
    const center = typeof centerId === 'string' && (centerId.length > 0 || role === SERVICE_ROLE);
    if (!strings || !center) throw new InvalidTokenError();
    return { sub, name, role, centerId };
  }

  private parse(segment: string): Record<string, any> {
    try {
      const decoded = JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
      if (decoded === null || typeof decoded !== 'object') throw new InvalidTokenError();
      return decoded;
    } catch {
      throw new InvalidTokenError();
    }
  }
}
