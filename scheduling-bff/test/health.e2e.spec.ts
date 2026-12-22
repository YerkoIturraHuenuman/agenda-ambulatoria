import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { readFileSync } from 'node:fs';
import { startFakeUpstream } from './support/fakeUpstream';
import { createBffApp } from './support/testApp';

type Fake = Awaited<ReturnType<typeof startFakeUpstream>>;

describe('public health (fake services)', () => {
  let app: INestApplication;
  let core: Fake;
  let notificationsUp = true;
  const version = JSON.parse(readFileSync('package.json', 'utf8')).version;

  beforeAll(async () => {
    core = await startFakeUpstream((call) => (call.url === '/api/v1/health' ? { body: { status: 'ok', version: '9.9.9' } } : undefined));
    const notifications = await startFakeUpstream((call) =>
      call.url === '/api/v1/health' && notificationsUp ? { body: { status: 'ok', version: '8.8.8' } } : undefined,
    );
    app = await createBffApp({ schedule: core.url, notifications: notifications.url });
  });
  afterAll(async () => {
    await app.close();
    await core.close();
  });

  it('needs no token and shows its own version and the services\' versions', async () => {
    const { body } = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(body).toEqual({
      status: 'ok',
      service: 'scheduling-bff',
      version,
      services: { 'scheduling-service': { status: 'up', version: '9.9.9' }, 'notifications-service': { status: 'up', version: '8.8.8' } },
    });
  });

  it('reports degraded when a service does not answer', async () => {
    notificationsUp = false;
    const { body } = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(body.status).toBe('degraded');
    expect(body.services['notifications-service']).toEqual({ status: 'down' });
  });
});
