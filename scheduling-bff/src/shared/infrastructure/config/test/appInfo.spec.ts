import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readAppInfo } from '../appInfo';

describe('readAppInfo', () => {
  it('returns the name and version of package.json', () => {
    const packageJson = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'));
    expect(readAppInfo()).toEqual({ name: packageJson.name, version: packageJson.version });
  });
});
