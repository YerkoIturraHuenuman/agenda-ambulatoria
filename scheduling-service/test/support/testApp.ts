import { execFileSync } from 'node:child_process';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { createCliPrisma, seedAll } from '@/shared/infrastructure/database/prisma/seed';
import request from 'supertest';
import { sign } from 'node:crypto';
import { TEST_ACTORS, TEST_DB, TEST_KEYS, TEST_TOKEN_TTL_SECONDS } from '../constants/testApp.constants';

export async function resetTestDatabase(): Promise<void> {
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DB_NAME: TEST_DB, DATABASE_URL: '' },
    stdio: 'pipe',
  });
  const prisma = createCliPrisma({ DB_NAME: TEST_DB });
  try {
    await seedAll(prisma, () => undefined);
  } finally {
    await prisma.$disconnect();
  }
}

export async function createTestApp(): Promise<INestApplication> {
  process.env.JWT_PUBLIC_KEY = TEST_KEYS.publicKey.export({ type: 'spki', format: 'pem' }).toString();
  await resetTestDatabase();
  process.env.DB_NAME = TEST_DB;
  process.env.NODE_ENV = 'test';
  process.env.LOG_LEVEL = 'silent';
  process.env.REFERENCE_NOW = '2026-12-16T12:00:00';

  const { AppModule } = await import('@/app.module');
  const { configureApp } = await import('@/shared/infrastructure/config/configureApp');
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

const AUDIENCE = 'scheduling-service';

const encode = (payload: unknown): string => Buffer.from(JSON.stringify(payload)).toString('base64url');

export function tokenFor(actor: keyof typeof TEST_ACTORS = 'manager', overrides: Record<string, unknown> = {}): string {
  const header = encode({ alg: 'EdDSA', typ: 'JWT' });
  const payload = encode({
    ...TEST_ACTORS[actor],
    iss: 'scheduling-bff',
    aud: [AUDIENCE],
    exp: Math.floor(Date.now() / 1000) + TEST_TOKEN_TTL_SECONDS,
    ...overrides,
  });
  const signature = sign(null, Buffer.from(`${header}.${payload}`), TEST_KEYS.privateKey).toString('base64url');
  return `${header}.${payload}.${signature}`;
}

export function authorizedClient(app: INestApplication, actor: keyof typeof TEST_ACTORS = 'manager') {
  return request.agent(app.getHttpServer()).set('authorization', `Bearer ${tokenFor(actor)}`);
}
