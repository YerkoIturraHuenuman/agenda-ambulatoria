import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { AccessCodeHasherPort } from '../../application/ports/accessCodeHasher.port';
import { DUMMY_HASH, SCRYPT_KEY_LENGTH, SCRYPT_SALT_BYTES, SCRYPT_SCHEME } from '../constants/accessCodeHasher.constants';

function derive(code: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(code, salt, SCRYPT_KEY_LENGTH, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

@Injectable()
export class ScryptAccessCodeHasher extends AccessCodeHasherPort {
  async hash(code: string): Promise<string> {
    const salt = randomBytes(SCRYPT_SALT_BYTES);
    const key = await derive(code, salt);
    return [SCRYPT_SCHEME, salt.toString('base64url'), key.toString('base64url')].join('$');
  }

  async verify(code: string, stored: string | null): Promise<boolean> {
    const [scheme, salt, key] = (stored ?? DUMMY_HASH).split('$');
    if (scheme !== SCRYPT_SCHEME || !salt || !key) return false;
    const expected = Buffer.from(key, 'base64url');
    const actual = await derive(code, Buffer.from(salt, 'base64url'));
    return expected.length === actual.length && timingSafeEqual(expected, actual) && stored !== null;
  }
}
