import { INestApplication } from '@nestjs/common';
import { DbService } from '@/shared/infrastructure/database/prisma/db.service';
import request from 'supertest';
import { createTestApp, authorizedClient, tokenFor } from './support/testApp';

describe('US-1/US-2 · schedule and statuses (Postgres real)', () => {
  let app: INestApplication;
  let db: DbService;
  const http = () => authorizedClient(app, 'secretary');

  beforeAll(async () => {
    app = await createTestApp();
    db = app.get(DbService);
  });
  afterAll(async () => app.close());

  it('CA5: the 16-12 schedule marks PAC-052 with no-show risk', async () => {
    const { body } = await http().get('/api/v1/schedule?date=2026-12-16&centerId=CEN-01').expect(200);
    const pac052 = body.rooms.flatMap((room: any) => room.appointments).find((appointment: any) => appointment.patient.id === 'PAC-052');
    expect(pac052.patient).toMatchObject({ noShowRisk: true, noShows90d: 2 });
  });

  it('shows the schedule by professional and room with each appointment\'s status', async () => {
    const { body } = await http().get('/api/v1/schedule?date=2026-12-17&centerId=CEN-01').expect(200);
    expect(body.rooms.length).toBeGreaterThan(0);
    expect(body.rooms[0]).toMatchObject({ room: expect.any(String), professional: { id: expect.any(String) } });
    expect(body.summary.total).toBe(body.rooms.reduce((total: number, room: any) => total + room.appointments.length, 0));
  });

  it('paginates rooms with cursor and keeps the full summary and filters on the server', async () => {
    const { body } = await http().get('/api/v1/schedule?date=2026-12-17&centerId=CEN-01&limit=2').expect(200);
    expect(body.rooms).toHaveLength(2);
    expect(body.nextCursor).toBe('2');
    expect(body.summary.total).toBe(51);
    expect(body.professionals.length).toBeGreaterThan(2);

    const second = await http().get(`/api/v1/schedule?date=2026-12-17&centerId=CEN-01&limit=2&cursor=${body.nextCursor}`).expect(200);
    expect(second.body.rooms).toHaveLength(2);
    expect(second.body.rooms[0].room).not.toBe(body.rooms[0].room);

    const filtered = await http().get('/api/v1/schedule?date=2026-12-17&centerId=CEN-01&status=scheduled').expect(200);
    expect(filtered.body.rooms.flatMap((room: any) => room.appointments).every((appointment: any) => appointment.status === 'scheduled')).toBe(true);
    expect(filtered.body.summary.total).toBe(51);
  });

  it('CA4: an attended appointment cannot change to no_show (422)', async () => {
    const { id } = (await db.client.appointment.findFirst({ where: { status: 'attended' }, select: { id: true } }))!;
    const response = await http().patch(`/api/v1/appointments/${id}/status`).send({ status: 'no_show' }).expect(422);
    expect(response.body.code).toBe('INVALID_TRANSITION');
  });

  it('CA3 / R2: cancelling with more than 60 minutes releases a slot and the audit log is recorded', async () => {
    const { id } = (await db.client.appointment.findFirst({
      where: { status: 'confirmed', startsAt: { gte: new Date('2026-12-17T00:00:00Z') } },
      orderBy: { startsAt: 'asc' },
      select: { id: true },
    }))!;
    const response = await http().patch(`/api/v1/appointments/${id}/status`).send({ status: 'cancelled' }).expect(200);
    expect(response.body.releasedSlot).toMatchObject({ appointmentId: id, status: 'open' });
    const transitions = await db.client.appointmentTransition.findMany({ where: { appointmentId: id }, select: { from: true, to: true, userId: true } });
    expect(transitions).toEqual([{ from: 'confirmed', to: 'cancelled', userId: 'USR-01' }]);
  });

  it('a non-existent user is rejected and the transaction does not leave the appointment half done', async () => {
    const { id } = (await db.client.appointment.findFirst({
      where: { status: 'scheduled', startsAt: { gte: new Date('2026-12-17T00:00:00Z') } },
      select: { id: true },
    }))!;
    await request(app.getHttpServer())
      .patch(`/api/v1/appointments/${id}/status`)
      .set('authorization', `Bearer ${tokenFor('secretary', { sub: 'NOT-EXISTS' })}`)
      .send({ status: 'confirmed' })
      .expect(422);
    expect((await db.client.appointment.findUnique({ where: { id } }))!.status).toBe('scheduled');
  });

  it('R6: two appointments cannot occupy the same room at the same time; cancelled ones do not block', async () => {
    const createAppointment = (patientId: string) =>
      db.client.appointment.create({
        data: {
          centerId: 'CEN-01', professionalId: 'PROF-01', room: 'B1', specialtyCode: 3, consultationTypeCode: 1,
          patientId, identifierType: 7, startsAt: new Date('2026-12-30T09:00:00Z'), durationMin: 30, status: 'scheduled',
        },
      });
    await createAppointment('PAC-900');
    await expect(createAppointment('PAC-901')).rejects.toMatchObject({ code: 'P2039' });
    await db.client.appointment.updateMany({ where: { patientId: 'PAC-900' }, data: { status: 'cancelled' } });
    await expect(createAppointment('PAC-901')).resolves.toBeDefined();
  });
});

describe('Schedule filters on the server (real Postgres)', () => {
  let app: INestApplication;
  const http = () => authorizedClient(app, 'secretary');
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => app.close());

  it('narrows the whole day by no-show risk and by hour', async () => {
    const risk = (await http().get('/api/v1/schedule?date=2026-12-16&centerId=CEN-01&riskOnly=true&limit=24').expect(200)).body;
    const patients = risk.rooms.flatMap((room: any) => room.appointments).map((appointment: any) => appointment.patient);
    expect(patients.length).toBeGreaterThan(0);
    expect(patients.every((patient: any) => patient.noShowRisk === true)).toBe(true);
    expect(risk.summary.total).toBe(patients.length);

    const all = (await http().get('/api/v1/schedule?date=2026-12-16&centerId=CEN-01&limit=24').expect(200)).body;
    expect(all.hours.length).toBeGreaterThan(0);
    const hour = all.hours[0];
    const byHour = (await http().get(`/api/v1/schedule?date=2026-12-16&centerId=CEN-01&hour=${hour}&limit=24`).expect(200)).body;
    const starts = byHour.rooms.flatMap((room: any) => room.appointments).map((appointment: any) => appointment.startsAt);
    expect(starts.length).toBeGreaterThan(0);
    expect(starts.every((startsAt: string) => Number(startsAt.slice(11, 13)) === hour)).toBe(true);
  });
});

describe('Extra · reminder candidate appointments (real Postgres)', () => {
  let app: INestApplication;
  const http = () => authorizedClient(app, 'secretary');
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => app.close());

  it('only returns future scheduled appointments of patients with registered no-shows', async () => {
    const { body } = await http()
      .get('/api/v1/reminders/candidates?centerId=CEN-01&date=2026-12-16')
      .expect(200);
    expect(body.map((appointment: any) => appointment.patientId)).toContain('PAC-052');
    expect(body.every((appointment: any) => appointment.noShows90d >= 1)).toBe(true);
    const statuses = await http().get('/api/v1/schedule?date=2026-12-16&centerId=CEN-01');
    const scheduled = statuses.body.rooms.flatMap((room: any) => room.appointments).filter((appointment: any) => appointment.status === 'scheduled').length;
    expect(body.length).toBeLessThanOrEqual(scheduled);
  });
});
