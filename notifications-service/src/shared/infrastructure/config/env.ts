import { z } from 'zod';
import { schema } from '../constants/env.constants';

export type Env = z.infer<typeof schema>;

export function validateEnv(environment: Record<string, unknown>): Env {
  const parsed = schema.safeParse(environment);
  if (!parsed.success) {
    const detail = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    throw new Error(`Invalid configuration -> ${detail}`);
  }
  return parsed.data;
}
