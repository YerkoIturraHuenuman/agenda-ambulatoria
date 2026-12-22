import { INestApplication } from '@nestjs/common';
import { createTestApp, authorizedClient } from './support/testApp';

describe('US-5 · manager dashboard (real Postgres)', () => {
  let app: INestApplication;
  const http = () => authorizedClient(app, 'secretary');
  const asManager = () => authorizedClient(app, 'manager');
  const period = 'centerId=CEN-01&from=2026-12-16&to=2026-12-18';

  const slotRelease = async (appointmentId: string) =>
    (await http().patch(`/api/v1/appointments/${appointmentId}/status`).send({ status: 'cancelled' }).expect(200)).body.releasedSlot.id;
  const offer = async (slotId: number) =>
    (await http().post(`/api/v1/slots/${slotId}/offers`).send({}).expect(201)).body;
  const respond = async (offerId: number, response: string) =>
    (await http().post(`/api/v1/offers/${offerId}/response`).send({ response }).expect(200)).body;

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => app.close());

  it('no activity: released slots that can still be offered are not counted as lost hours', async () => {
    const { body } = await asManager().get(`/api/v1/dashboard/summary?${period}`).expect(200);
    expect(body.slots).toMatchObject({ released: 5, recovered: 0, recoveryRate: 0 });
    expect(body.offers).toMatchObject({ total: 0, acceptanceRate: null });
    expect(body.hours.lost).toBeGreaterThan(0);
    expect(body.hours.lostPercentage).toBeGreaterThan(0);
    expect(body.lostByReason.map((reason: any) => reason.reason)).toContain('no_show');
    expect(body.lostByReason.map((reason: any) => reason.reason)).not.toContain('released_slot_not_recovered');
  });

  it('counts released slots, recovered slots and the offer history', async () => {
    const slotA = await slotRelease('CIT-0068');
    const firstOffer = await offer(slotA);
    const firstResponse = await respond(firstOffer.id, 'rejected');
    await respond(firstResponse.nextOffer.id, 'accepted');
    const slotB = await slotRelease('CIT-0088');
    await offer(slotB);

    const { body } = await asManager().get(`/api/v1/dashboard/summary?${period}`).expect(200);
    expect(body.slots).toMatchObject({ released: 7, recovered: 1, inManagement: 6, lost: 0, recoveryRate: 0.143 });
    expect(body.offers).toMatchObject({ total: 3, accepted: 1, rejected: 1, pending: 1, acceptanceRate: 0.5 });
    expect(body.hours.recovered).toBe(0.5);
    expect(body.lostByReason).toEqual(
      expect.arrayContaining([expect.objectContaining({ reason: 'recovered_slot', appointments: 1 })]),
    );

    const history = (await asManager().get(`/api/v1/dashboard/offers?${period}&pageSize=2`).expect(200)).body;
    expect(history.total).toBe(3);
    expect(history.items).toHaveLength(2);
    expect(history.items[0].id).toBeGreaterThan(history.items[1].id);
    expect(history.items[0].offeredBy.name).toContain('Camila');

    const rejected = (await asManager().get(`/api/v1/dashboard/offers?${period}&response=rejected`).expect(200)).body;
    expect(rejected.items.map((offer: any) => offer.patientId)).toEqual(['PAC-022']);
  });

  it('validates the period (400)', async () => {
    await asManager().get('/api/v1/dashboard/summary?centerId=CEN-01&from=yesterday&to=2026-12-18').expect(400);
    await asManager().get('/api/v1/dashboard/summary?centerId=CEN-01').expect(400);
  });

  it('exposes the center\'s reference time so the front end knows "today"', async () => {
    const { body } = await http().get('/api/v1/catalogs/now').expect(200);
    expect(body.date).toBe('2026-12-16');
  });
});
