import { ScryptAccessCodeHasher } from '../scryptAccessCodeHasher';

describe('ScryptAccessCodeHasher', () => {
  const hasher = new ScryptAccessCodeHasher();

  it('hashes with a random salt and verifies the right code', async () => {
    const first = await hasher.hash('123456');
    const second = await hasher.hash('123456');
    expect(first).not.toBe(second);
    expect(first.startsWith('scrypt$')).toBe(true);
    expect(await hasher.verify('123456', first)).toBe(true);
  });

  it('rejects a wrong code and a malformed or missing hash', async () => {
    const hash = await hasher.hash('123456');
    expect(await hasher.verify('000000', hash)).toBe(false);
    expect(await hasher.verify('123456', 'md5$a$b')).toBe(false);
    expect(await hasher.verify('123456', 'scrypt$only')).toBe(false);
    expect(await hasher.verify('123456', null)).toBe(false);
  });
});
