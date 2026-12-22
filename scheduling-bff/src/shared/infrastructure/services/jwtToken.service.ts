import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createPrivateKey, createPublicKey, KeyObject, sign as signBytes, verify as verifySignature } from 'node:crypto';
import { SessionClaims } from '../../application/dto/sessionClaims';
import { SignedToken, TokenPort } from '../../application/ports/token.port';
import { Env } from '../config/env';
import {
  JWT_ALGORITHM,
  JWT_AUDIENCES,
  JWT_ISSUER,
  JWT_TYPE,
  SERVICE_CLAIMS,
  SERVICE_ROLE,
  SERVICE_TOKEN_TTL_SECONDS,
} from '../constants/token.constants';
import { ExpiredTokenError, InvalidTokenError } from '../errors/tokenErrors';

const encode = (payload: object): string => Buffer.from(JSON.stringify(payload)).toString('base64url');

const nowInSeconds = (): number => Math.floor(Date.now() / 1000);

@Injectable()
export class JwtTokenService extends TokenPort {
  private readonly privateKey: KeyObject;
  private readonly publicKey: KeyObject;
  private readonly keyId: string;
  private readonly ttlSeconds: number;

  constructor(config: ConfigService<Env, true>) {
    super();
    this.privateKey = createPrivateKey(config.get('JWT_PRIVATE_KEY', { infer: true }).replace(/\\n/g, '\n'));
    this.publicKey = createPublicKey(this.privateKey);
    this.keyId = config.get('JWT_KEY_ID', { infer: true });
    this.ttlSeconds = config.get('JWT_TTL_SECONDS', { infer: true });
  }

  sign(claims: SessionClaims, nowSeconds = nowInSeconds()): SignedToken {
    return { token: this.issue(claims, this.ttlSeconds, nowSeconds), expiresIn: this.ttlSeconds };
  }

  signService(nowSeconds = nowInSeconds()): string {
    return this.issue(SERVICE_CLAIMS, SERVICE_TOKEN_TTL_SECONDS, nowSeconds);
  }

  verify(token: string, nowSeconds = nowInSeconds()): SessionClaims {
    const parts = token.split('.');
    if (parts.length !== 3) throw new InvalidTokenError();
    const [header, payload, signature] = parts;

    if (this.parse(header).alg !== JWT_ALGORITHM) throw new InvalidTokenError();
    if (!verifySignature(null, Buffer.from(`${header}.${payload}`), this.publicKey, Buffer.from(signature, 'base64url'))) {
      throw new InvalidTokenError();
    }

    const body = this.parse(payload);
    if (typeof body.exp !== 'number') throw new InvalidTokenError();
    if (body.exp <= nowSeconds) throw new ExpiredTokenError();
    if (body.iss !== JWT_ISSUER) throw new InvalidTokenError();

    const { sub, name, role, centerId } = body;
    if (![sub, name, role, centerId].every((claim) => typeof claim === 'string' && claim.length > 0)) throw new InvalidTokenError();
    if (role === SERVICE_ROLE) throw new InvalidTokenError();
    return { sub, name, role, centerId, exp: body.exp };
  }

  private issue(claims: SessionClaims, ttlSeconds: number, nowSeconds: number): string {
    const header = encode({ alg: JWT_ALGORITHM, typ: JWT_TYPE, kid: this.keyId });
    const payload = encode({ ...claims, iss: JWT_ISSUER, aud: JWT_AUDIENCES, iat: nowSeconds, exp: nowSeconds + ttlSeconds });
    const signature = signBytes(null, Buffer.from(`${header}.${payload}`), this.privateKey).toString('base64url');
    return `${header}.${payload}.${signature}`;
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
