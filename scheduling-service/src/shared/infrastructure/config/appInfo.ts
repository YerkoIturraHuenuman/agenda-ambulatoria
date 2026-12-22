import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface AppInfo {
  name: string;
  version: string;
}

export function readAppInfo(): AppInfo {
  const { name, version } = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'));
  return { name, version };
}
