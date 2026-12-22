import { z } from 'zod';

export const booleanString = z
  .enum(['true', 'false'])
  .default('true')
  .transform((flag) => flag === 'true');

export const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  SWAGGER_ENABLED: booleanString,
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DB_HOST: z.string().min(1).default('localhost'),
  DB_PORT: z.coerce.number().int().positive().default(5432),
  DB_USER: z.string().min(1),
  DB_NAME: z.string().min(1),
  DB_POOL_MAX: z.coerce.number().int().positive().default(10),
  DB_SSL: booleanString,
  JWT_PUBLIC_KEY: z.string().min(1),
  JWT_PUBLIC_KEY_PREVIOUS: z.string().optional().or(z.literal('').transform(() => undefined)),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  CLINIC_TIMEZONE: z.string().default('America/Santiago'),
  REFERENCE_NOW: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/, 'Expected format: YYYY-MM-DDTHH:mm[:ss]')
    .optional()
    .or(z.literal('').transform(() => undefined)),
});
