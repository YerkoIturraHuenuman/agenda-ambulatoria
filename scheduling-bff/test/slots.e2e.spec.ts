import { INestApplication } from '@nestjs/common';
import { startFakeUpstream } from './support/fakeUpstream';
import { authorizedClient, createBffApp } from './support/testApp';

describe('US-3 · slots and candidates (fake services)', () => {
  let app: INestApplication;
  let schedule: Awaited<ReturnType<typeof startFakeUpstream>>;
  const http = () => authorizedClient(app, 'secretary');

  beforeAll(async () => {
    schedule = await startFakeUpstream((call) => {
      if (call.url.startsWith('/api/v1/slots/7/candidates')) {
        return { body: { slot: { id: 7 }, candidates: [{ position: 1, patientId: 'PAC-022', reason: 'Priority High' }], totalEligible: 1, skipped: [] } };
      }
      if (call.url.startsWith('/api/v1/slots/999/')) return { status: 404, body: { statusCode: 404, code: 'SLOT_NOT_FOUND', message: 'Slot 999 does not exist.' } };
      if (call.url.startsWith('/api/v1/slots?')) return { body: [{ id: 7, status: 'open' }] };
    });
    app = await createBffApp({ schedule: schedule.url, notifications: schedule.url });
  });
  afterAll(async () => {
    await app.close();
    await schedule.close();
  });
  beforeEach(() => schedule.calls.splice(0));

  it('lists the center\'s slots and passes the status filter', async () => {
    const { body } = await http().get('/api/v1/slots?centerId=CEN-01&status=open').expect(200);
    expect(body).toEqual([{ id: 7, status: 'open' }]);
    expect(schedule.calls[0].url).toBe('/api/v1/slots?centerId=CEN-01&status=open');
  });

  it('CA1: returns the candidates in the order and with the reason the service computes', async () => {
    const { body } = await http().get('/api/v1/slots/7/candidates?limit=3').expect(200);
    expect(body.candidates[0]).toMatchObject({ patientId: 'PAC-022', reason: 'Priority High' });
    expect(schedule.calls[0].url).toBe('/api/v1/slots/7/candidates?limit=3');
  });

  it('the service\'s business 404 arrives with its code', async () => {
    const response = await http().get('/api/v1/slots/999/candidates').expect(404);
    expect(response.body.code).toBe('SLOT_NOT_FOUND');
  });

  it('validates parameters before calling the service', async () => {
    await http().get('/api/v1/slots').expect(400);
    await http().get('/api/v1/slots?centerId=CEN-01&status=broken').expect(400);
    await http().get('/api/v1/slots/abc/candidates').expect(400);
    await http().get('/api/v1/slots/7/candidates?limit=500').expect(400);
    expect(schedule.calls).toHaveLength(0);
  });
});
