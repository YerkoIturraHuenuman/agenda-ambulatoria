import { INestApplication } from '@nestjs/common';
import { startFakeUpstream } from './support/fakeUpstream';
import { authorizedClient, createBffApp } from './support/testApp';
import { SCHEDULE } from './fixtures/schedule.e2e.fixtures';

type Fake = Awaited<ReturnType<typeof startFakeUpstream>>;

describe('US-1 and US-2 · schedule and statuses (fake services)', () => {
  let app: INestApplication;
  let schedule: Fake;
  let scheduleMode: 'ok' | 'error' | 'slow' = 'ok';
  let failSlots = false;
  const scheduleCalls = () => schedule.calls.filter((call) => call.url.startsWith('/api/v1/schedule'));
  let responsePatch: { status: number; body: unknown } = { status: 200, body: {} };
  const http = () => authorizedClient(app, 'secretary');

  beforeAll(async () => {
    schedule = await startFakeUpstream((call) => {
      if (call.method === 'PATCH') return responsePatch;
      if (call.url.startsWith('/api/v1/slots')) {
        return failSlots ? { status: 500, body: {} } : { body: { items: [{ id: 1 }], total: 3, page: 1, pageSize: 1, professionals: [] } };
      }
      if (!call.url.startsWith('/api/v1/schedule')) return undefined;
      if (scheduleMode === 'error') return { status: 500, body: { detail: 'internal stack' } };
      if (scheduleMode === 'slow') return { body: SCHEDULE, delayMs: 1500 };
      return { body: SCHEDULE };
    });
    app = await createBffApp({ schedule: schedule.url, notifications: schedule.url });
  });
  afterAll(async () => {
    await app.close();
    await schedule.close();
  });
  beforeEach(() => {
    scheduleMode = 'ok';
    failSlots = false;
    schedule.calls.splice(0);
  });

  describe('US-1 · daily schedule', () => {
    it('returns the service\'s schedule and passes it the filters', async () => {
      const { body } = await http().get('/api/v1/schedule?date=2026-12-16&centerId=CEN-01&professionalId=PROF-01').expect(200);
      expect(body.rooms[0].appointments[0].patient.noShowRisk).toBe(true);
      expect(scheduleCalls()[0].url).toBe('/api/v1/schedule?date=2026-12-16&centerId=CEN-01&professionalId=PROF-01');
    });

    it('adds how many open slots there are, without asking the front end for them again', async () => {
      const { body } = await http().get('/api/v1/schedule?date=2026-12-16&centerId=CEN-01').expect(200);
      expect(body.openSlots).toEqual({ total: 3 });
      expect(body.warnings).toEqual([]);
      expect(schedule.calls.find((call) => call.url.startsWith('/api/v1/slots'))?.url).toBe('/api/v1/slots?centerId=CEN-01&status=open&pageSize=1');
    });

    it('if the slots do not load, it still returns the schedule with a warning', async () => {
      failSlots = true;
      const { body } = await http().get('/api/v1/schedule?date=2026-12-16&centerId=CEN-01').expect(200);
      expect(body.rooms).toHaveLength(1);
      expect(body.openSlots).toBeNull();
      expect(body.warnings[0]).toContain('cupos');
    });

    it('validates the input at the edge: it does not even reach the service', async () => {
      await http().get('/api/v1/schedule?date=16-12-2026&centerId=CEN-01').expect(400);
      await http().get('/api/v1/schedule?date=2026-12-16').expect(400);
      await http().get('/api/v1/schedule?date=2026-12-16&centerId=CEN-01&other=1').expect(400);
      expect(schedule.calls).toHaveLength(0);
    });

    it('if the service fails with 500 it answers 502 without leaking its internal detail', async () => {
      scheduleMode = 'error';
      const response = await http().get('/api/v1/schedule?date=2026-12-16&centerId=CEN-01').expect(502);
      expect(response.body.code).toBe('SERVICE_WITH_ERROR');
      expect(JSON.stringify(response.body)).not.toContain('internal stack');
      expect(scheduleCalls()).toHaveLength(3);
    });

    it('if the service is too slow it answers 504', async () => {
      scheduleMode = 'slow';
      const response = await http().get('/api/v1/schedule?date=2026-12-16&centerId=CEN-01').expect(504);
      expect(response.body.code).toBe('SLOW_SERVICE');
    });
  });

  describe('US-2 · appointment status change', () => {
    it('cancelling in advance returns the released slot reported by the service', async () => {
      responsePatch = { status: 200, body: { appointment: { id: 'CIT-0055', status: 'cancelled' }, releasedSlot: { id: 1 } } };
      const { body } = await http().patch('/api/v1/appointments/CIT-0055/status').send({ status: 'cancelled' }).expect(200);
      expect(body.releasedSlot.id).toBe(1);
      expect(schedule.calls[0]).toMatchObject({ method: 'PATCH', url: '/api/v1/appointments/CIT-0055/status', body: { status: 'cancelled' } });
    });

    it('CA4: the service\'s business rejection (422) arrives intact, with its code', async () => {
      responsePatch = { status: 422, body: { statusCode: 422, code: 'INVALID_TRANSITION', message: 'estado final' } };
      const response = await http().patch('/api/v1/appointments/CIT-0001/status').send({ status: 'no_show' }).expect(422);
      expect(response.body.code).toBe('INVALID_TRANSITION');
    });

    it('a write that fails is not retried on its own', async () => {
      responsePatch = { status: 503, body: {} };
      await http().patch('/api/v1/appointments/CIT-1/status').send({ status: 'confirmed' }).expect(502);
      expect(schedule.calls).toHaveLength(1);
    });

    it('rejects invalid statuses and fields before calling the service', async () => {
      await http().patch('/api/v1/appointments/CIT-1/status').send({ status: 'flying' }).expect(400);
      await http().patch('/api/v1/appointments/CIT-1/status').send({}).expect(400);
      await http().patch('/api/v1/appointments/CIT-1/status').send({ status: 'cancelled', extra: 1 }).expect(400);
      expect(schedule.calls).toHaveLength(0);
    });
  });
});
