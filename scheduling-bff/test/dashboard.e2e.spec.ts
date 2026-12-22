import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { startFakeUpstream } from './support/fakeUpstream';
import { authorizedClient, createBffApp } from './support/testApp';
import { PERIOD } from './fixtures/dashboard.e2e.fixtures';

describe('US-5 · manager dashboard (fake services)', () => {
  let app: INestApplication;
  let schedule: Awaited<ReturnType<typeof startFakeUpstream>>;
  const http = () => authorizedClient(app, 'manager');

  beforeAll(async () => {
    schedule = await startFakeUpstream((call) => {
      if (call.url === '/api/v1/users') return { body: [{ id: 'USR-01', role: 'secretary' }, { id: 'USR-03', role: 'manager' }] };
      if (call.url.startsWith('/api/v1/dashboard/summary')) return { body: { releasedSlots: 4, recoveredSlots: 1, recoveryRate: 0.25 } };
      if (call.url.startsWith('/api/v1/dashboard/offers')) return { body: { items: [{ id: 1 }], total: 1, page: 1, pageSize: 20 } };
    });
    app = await createBffApp({ schedule: schedule.url, notifications: schedule.url });
  });
  afterAll(async () => {
    await app.close();
    await schedule.close();
  });
  beforeEach(() => schedule.calls.splice(0));

  it('the manager sees the period summary', async () => {
    const { body } = await http().get(`/api/v1/dashboard/summary?${PERIOD}`).expect(200);
    expect(body).toMatchObject({ releasedSlots: 4, recoveredSlots: 1 });
    expect(schedule.calls.at(-1)?.url).toBe(`/api/v1/dashboard/summary?${PERIOD}`);
  });

  it('the manager sees the offer history, with filter and pagination', async () => {
    const { body } = await http().get(`/api/v1/dashboard/offers?${PERIOD}&response=rejected&page=1&pageSize=20`).expect(200);
    expect(body.total).toBe(1);
    expect(schedule.calls.at(-1)?.url).toContain('response=rejected');
  });

  it('a secretary does not see the dashboard: 403 and the dashboard service is not queried', async () => {
    const response = await authorizedClient(app, 'secretary').get(`/api/v1/dashboard/summary?${PERIOD}`).expect(403);
    expect(response.body.code).toBe('MANAGER_ONLY_ACCESS');
    expect(schedule.calls.some((call) => call.url.startsWith('/api/v1/dashboard'))).toBe(false);
  });

  it('without a session or with a malformed one it does not get in', async () => {
    await request(app.getHttpServer()).get(`/api/v1/dashboard/summary?${PERIOD}`).expect(401);
    await request(app.getHttpServer()).get(`/api/v1/dashboard/offers?${PERIOD}`).set('authorization', 'Bearer a.b.c').expect(401);
  });

  it('validates the period first', async () => {
    await http().get('/api/v1/dashboard/summary?centerId=CEN-01&from=yesterday&to=2026-12-18').expect(400);
    await http().get(`/api/v1/dashboard/offers?${PERIOD}&pageSize=1000`).expect(400);
    expect(schedule.calls).toHaveLength(0);
  });
});
