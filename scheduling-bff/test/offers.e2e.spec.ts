import { INestApplication } from '@nestjs/common';
import { startFakeUpstream } from './support/fakeUpstream';
import { authorizedClient, createBffApp } from './support/testApp';

describe('US-4 · offers (fake services)', () => {
  let app: INestApplication;
  let schedule: Awaited<ReturnType<typeof startFakeUpstream>>;
  let next: { status: number; body: unknown } = { status: 200, body: {} };
  const http = () => authorizedClient(app, 'secretary');

  beforeAll(async () => {
    schedule = await startFakeUpstream((call) => {
      if (call.method === 'POST') return next;
      if (call.url === '/api/v1/slots/7/offers') return { body: [{ id: 1, order: 1, patientId: 'PAC-022', response: 'rejected' }, { id: 2, order: 2, patientId: 'PAC-014', response: 'pending' }] };
    });
    app = await createBffApp({ schedule: schedule.url, notifications: schedule.url });
  });
  afterAll(async () => {
    await app.close();
    await schedule.close();
  });
  beforeEach(() => schedule.calls.splice(0));

  it('offers the slot and returns the created offer', async () => {
    next = { status: 201, body: { id: 1, patientId: 'PAC-022', order: 1 } };
    const { body } = await http().post('/api/v1/slots/7/offers').send({}).expect(201);
    expect(body.patientId).toBe('PAC-022');
    expect(schedule.calls[0]).toMatchObject({ method: 'POST', url: '/api/v1/slots/7/offers', body: {} });
  });

  it('CA2: on rejection, the service moves to the next one and the BFF returns both offers', async () => {
    next = { status: 200, body: { offer: { id: 1, response: 'rejected' }, next: { id: 2, patientId: 'PAC-014' } } };
    const { body } = await http().post('/api/v1/offers/1/response').send({ response: 'rejected' }).expect(200);
    expect(body.next.patientId).toBe('PAC-014');
    const hist = await http().get('/api/v1/slots/7/offers').expect(200);
    expect(hist.body).toHaveLength(2);
  });

  it('R5: there is no way to delete or edit an offer from the BFF', async () => {
    await http().delete('/api/v1/offers/1').expect(404);
    await http().patch('/api/v1/offers/1').send({ response: 'accepted' }).expect(404);
    await http().delete('/api/v1/slots/7/offers').expect(404);
  });

  it('the service\'s business conflict (409) arrives with its code', async () => {
    next = { status: 409, body: { statusCode: 409, code: 'OFFER_ALREADY_ANSWERED', message: 'already answered' } };
    const response = await http().post('/api/v1/offers/1/response').send({ response: 'accepted' }).expect(409);
    expect(response.body.code).toBe('OFFER_ALREADY_ANSWERED');
  });

  it('validates response and ids before calling the service', async () => {
    await http().post('/api/v1/offers/1/response').send({ response: 'maybe' }).expect(400);
    await http().post('/api/v1/offers/x/response').send({ response: 'accepted' }).expect(400);
    expect(schedule.calls).toHaveLength(0);
  });

  it('an offer is not retried on its own if the service fails', async () => {
    next = { status: 503, body: {} };
    await http().post('/api/v1/slots/7/offers').send({}).expect(502);
    expect(schedule.calls).toHaveLength(1);
  });
});
