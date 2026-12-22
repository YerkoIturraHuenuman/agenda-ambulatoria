import { ConfigService } from '@nestjs/config';
import { generateKeyPairSync, KeyObject, sign } from 'node:crypto';
import { JWT_AUDIENCE, JWT_ISSUER } from '../../constants/token.constants';
import { ExpiredTokenError, InvalidTokenError } from '../../errors/tokenErrors';
import { JwtTokenVerifier } from '../jwtTokenVerifier';

const pair = () => generateKeyPairSync('ed25519');
const toPem = (key: KeyObject) => key.export({ type: 'spki', format: 'pem' }).toString().replace(/\n/g, '\\n');
const encode = (payload: unknown) => Buffer.from(JSON.stringify(payload)).toString('base64url');

const token = (privateKey: KeyObject, payload: Record<string, unknown>, header: Record<string, unknown> = { alg: 'EdDSA', typ: 'JWT' }) => {
  const signed = `${encode(header)}.${encode(payload)}`;
  return `${signed}.${sign(null, Buffer.from(signed), privateKey).toString('base64url')}`;
};

const valid = { sub: 'USR-01', name: 'Camila', role: 'secretary', centerId: 'CEN-01', iss: JWT_ISSUER, aud: [JWT_AUDIENCE], exp: 2_000_000_000 };

const verifier = (current: KeyObject, previous?: KeyObject) =>
  new JwtTokenVerifier({
    get: (key: string) => (key === 'JWT_PUBLIC_KEY' ? toPem(current) : previous ? toPem(previous) : undefined),
  } as unknown as ConfigService<any, true>);

describe('JwtTokenVerifier', () => {
  const { publicKey, privateKey } = pair();
  const subject = verifier(publicKey);

  it('accepts a valid token and returns the claims', () => {
    expect(subject.verify(token(privateKey, valid), 1_900_000_000)).toEqual({ sub: 'USR-01', name: 'Camila', role: 'secretary', centerId: 'CEN-01' });
  });

  it('accepts the previous key during a rotation', () => {
    const previousKeys = pair();
    expect(verifier(publicKey, previousKeys.publicKey).verify(token(previousKeys.privateKey, valid), 1_900_000_000).sub).toBe('USR-01');
  });

  it('accepts the service role without a center and a single audience string', () => {
    const service = { ...valid, role: 'service', centerId: '', aud: JWT_AUDIENCE };
    expect(subject.verify(token(privateKey, service), 1_900_000_000).role).toBe('service');
  });

  it('rejects an expired token', () => {
    expect(() => subject.verify(token(privateKey, valid), 2_000_000_001)).toThrow(ExpiredTokenError);
  });

  it('rejects wrong signature, algorithm, issuer, audience, claims and shape', () => {
    const other = pair();
    const at = 1_900_000_000;
    expect(() => subject.verify(token(other.privateKey, valid), at)).toThrow(InvalidTokenError);
    expect(() => subject.verify(token(privateKey, valid, { alg: 'HS256' }), at)).toThrow(InvalidTokenError);
    expect(() => subject.verify(token(privateKey, { ...valid, iss: 'otro' }), at)).toThrow(InvalidTokenError);
    expect(() => subject.verify(token(privateKey, { ...valid, aud: ['otro'] }), at)).toThrow(InvalidTokenError);
    expect(() => subject.verify(token(privateKey, { ...valid, exp: undefined }), at)).toThrow(InvalidTokenError);
    expect(() => subject.verify(token(privateKey, { ...valid, sub: '' }), at)).toThrow(InvalidTokenError);
    expect(() => subject.verify(token(privateKey, { ...valid, centerId: '' }), at)).toThrow(InvalidTokenError);
    expect(() => subject.verify('a.b', at)).toThrow(InvalidTokenError);
    expect(() => subject.verify('%%%.%%%.%%%', at)).toThrow(InvalidTokenError);
    expect(() => subject.verify(`${encode(null)}.${encode(valid)}.x`, at)).toThrow(InvalidTokenError);
  });

  it('uses the current clock when none is given', () => {
    expect(() => subject.verify(token(privateKey, valid))).not.toThrow();
  });
});
