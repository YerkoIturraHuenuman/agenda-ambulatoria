import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { generateKeyPairSync } from 'node:crypto';
import request from 'supertest';
import { TokenPort } from '@/shared/application/ports/token.port';
import { TEST_ACTORS, TEST_JWT_KEY_ID } from '../constants/testApp.constants';

export async function createBffApp(urls: { schedule: string; notifications: string }, extra: Record<string, string> = {}): Promise<INestApplication> {
  Object.assign(process.env, {
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    CORE_SERVICE_URL: urls.schedule,
    NOTIFICATIONS_SERVICE_URL: urls.notifications,
    UPSTREAM_TIMEOUT_MS: '600',
    UPSTREAM_RETRIES: '2',
    JWT_PRIVATE_KEY: generateKeyPairSync('ed25519').privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
    JWT_KEY_ID: TEST_JWT_KEY_ID,
    ...extra,
  });
  const { AppModule } = await import('@/app.module');
  const { configureApp } = await import('@/shared/infrastructure/config/configureApp');
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

export function authorizedClient(app: INestApplication, actor: keyof typeof TEST_ACTORS = 'secretary') {
  const { token } = app.get(TokenPort).sign(TEST_ACTORS[actor]);
  return request.agent(app.getHttpServer()).set('authorization', `Bearer ${token}`);
}
