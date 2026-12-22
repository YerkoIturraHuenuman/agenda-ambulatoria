import { z } from 'zod';

export const booleanString = z
  .enum(['true', 'false'])
  .default('true')
  .transform((flag) => flag === 'true');

export const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3003),
  SWAGGER_ENABLED: booleanString,
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  JWT_PRIVATE_KEY: z.string().min(1),
  JWT_KEY_ID: z.string().min(1).default('k1'),
  JWT_TTL_SECONDS: z.coerce.number().int().min(60).max(86_400).default(1_800),
  TURNSTILE_SECRET_KEY: z.string().optional(),
  CORE_SERVICE_URL: z.url(),
  NOTIFICATIONS_SERVICE_URL: z.url(),
  UPSTREAM_TIMEOUT_MS: z.coerce.number().int().min(100).max(60_000).default(4000),
  UPSTREAM_RETRIES: z.coerce.number().int().min(0).max(5).default(2),
});
