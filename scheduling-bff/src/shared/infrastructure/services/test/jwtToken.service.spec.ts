import { ConfigService } from '@nestjs/config';
import { generateKeyPairSync, KeyObject, sign } from 'node:crypto';
import { JWT_AUDIENCES, JWT_ISSUER } from '../../constants/token.constants';
import { ExpiredTokenError, InvalidTokenError } from '../../errors/tokenErrors';
import { JwtTokenService } from '../jwtToken.service';

const toPem = (key: KeyObject) => key.export({ type: 'pkcs8', format: 'pem' }).toString().replace(/\n/g, '\\n');
const encode = (payload: unknown) => Buffer.from(JSON.stringify(payload)).toString('base64url');
const claims = { sub: 'USR-01', name: 'Camila', role: 'secretary', centerId: 'CEN-01' };

const build = (privateKey: KeyObject) =>
  new JwtTokenService({
    get: (key: string) => ({ JWT_PRIVATE_KEY: toPem(privateKey), JWT_KEY_ID: 'k1', JWT_TTL_SECONDS: 1800 })[key],
  } as unknown as ConfigService<any, true>);

const forge = (privateKey: KeyObject, payload: Record<string, unknown>, header: Record<string, unknown> = { alg: 'EdDSA' }) => {
  const signed = `${encode(header)}.${encode(payload)}`;
  return `${signed}.${sign(null, Buffer.from(signed), privateKey).toString('base64url')}`;
};

describe('JwtTokenService', () => {
  const { privateKey } = generateKeyPairSync('ed25519');
  const service = build(privateKey);
  const at = 1_900_000_000;

  it('signs a session token that it can verify', () => {
    const { token, expiresIn } = service.sign(claims, at);
    expect(expiresIn).toBe(1800);
    expect(service.verify(token, at + 10)).toEqual({ ...claims, exp: at + 1800 });
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());
    expect(payload).toMatchObject({ iss: JWT_ISSUER, aud: JWT_AUDIENCES });
  });

  it('signs a short service token that is not a valid user session', () => {
    expect(() => service.verify(service.signService(at), at + 1)).toThrow(InvalidTokenError);
  });

  it('rejects an expired token', () => {
    const { token } = service.sign(claims, at);
    expect(() => service.verify(token, at + 1800)).toThrow(ExpiredTokenError);
  });

  it('rejects tokens that are malformed, foreign or incomplete', () => {
    const other = generateKeyPairSync('ed25519').privateKey;
    const body = { ...claims, iss: JWT_ISSUER, exp: at + 100 };
    expect(() => service.verify('a.b', at)).toThrow(InvalidTokenError);
    expect(() => service.verify('%%%.%%%.%%%', at)).toThrow(InvalidTokenError);
    expect(() => service.verify(`${encode(null)}.${encode(body)}.x`, at)).toThrow(InvalidTokenError);
    expect(() => service.verify(forge(privateKey, body, { alg: 'HS256' }), at)).toThrow(InvalidTokenError);
    expect(() => service.verify(forge(other, body), at)).toThrow(InvalidTokenError);
    expect(() => service.verify(forge(privateKey, { ...body, exp: undefined }), at)).toThrow(InvalidTokenError);
    expect(() => service.verify(forge(privateKey, { ...body, iss: 'otro' }), at)).toThrow(InvalidTokenError);
    expect(() => service.verify(forge(privateKey, { ...body, sub: '' }), at)).toThrow(InvalidTokenError);
  });

  it('uses the current clock when none is given', () => {
    expect(service.verify(service.sign(claims).token).sub).toBe('USR-01');
    expect(service.verify(service.sign(claims).token).role).toBe('secretary');
    expect(service.signService().split('.')).toHaveLength(3);
  });
});
