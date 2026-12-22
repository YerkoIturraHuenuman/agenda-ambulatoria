import { defineConfig } from 'prisma/config';

function loadEnv(): void {
  try {
    process.loadEnvFile();
  } catch {
    return;
  }
}

function databaseUrl(): string {
  const env = process.env;
  if (env.DATABASE_URL) return env.DATABASE_URL;
  const user = encodeURIComponent(env.DB_USER ?? '');
  return `postgresql://${user}@${env.DB_HOST ?? 'localhost'}:${env.DB_PORT ?? '5432'}/${env.DB_NAME ?? ''}`;
}

loadEnv();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: databaseUrl() },
});
