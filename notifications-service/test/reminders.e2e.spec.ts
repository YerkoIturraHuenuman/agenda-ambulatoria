import { INestApplication } from '@nestjs/common';
import { createTestApp, authorizedClient } from './support/testApp';

const appointment = (appointmentId: string, noShows90d: number, time: string) => ({
  appointmentId, patientId: `PAC-${appointmentId}`, identifierType: 7, startsAt: `2026-12-17T${time}:00`, professional: 'Dra. X',
  specialty: 'Cardiología', room: 'B1', noShows90d, noShowRisk: noShows90d >= 2,
});

describe('Prioritized reminders (real Postgres)', () => {
  let app: INestApplication;
  const http = () => authorizedClient(app, 'secretary');
  const batch = [appointment('CIT-A', 0, '09:00'), appointment('CIT-B', 3, '15:00'), appointment('CIT-C', 2, '10:00'), appointment('CIT-D', 2, '09:30')];

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => app.close());

  it('generates the queue and delivers it from highest to lowest risk', async () => {
    const response = await http().post('/api/v1/reminders/generate').send({ centerId: 'CEN-01', appointments: batch }).expect(200);
    expect(response.body).toMatchObject({ received: 4, created: 4, updated: 0, skippedBySent: 0 });

    const { body } = await http().get('/api/v1/reminders?centerId=CEN-01&date=2026-12-17').expect(200);
    expect(body.items.map((reminder: any) => reminder.appointmentId)).toEqual(['CIT-B', 'CIT-D', 'CIT-C', 'CIT-A']);
    expect(body.items.map((reminder: any) => reminder.position)).toEqual([1, 2, 3, 4]);
    expect(body.items[0].reason).toContain('3 inasistencias');
  });

  it('regenerating is idempotent: it updates the risk and does not duplicate', async () => {
    const regenerated = batch.map((appointment) => (appointment.appointmentId === 'CIT-A' ? { ...appointment, noShows90d: 5, noShowRisk: true } : appointment));
    const response = await http().post('/api/v1/reminders/generate').send({ centerId: 'CEN-01', appointments: regenerated }).expect(200);
    expect(response.body).toMatchObject({ created: 0, updated: 4 });
    const { body } = await http().get('/api/v1/reminders?centerId=CEN-01&date=2026-12-17').expect(200);
    expect(body.total).toBe(4);
    expect(body.items[0].appointmentId).toBe('CIT-A');
  });

  it('sending marks the reminder, is not repeated and what was sent is not altered on regeneration', async () => {
    const { body } = await http().get('/api/v1/reminders?centerId=CEN-01&date=2026-12-17').expect(200);
    const first = body.items[0];
    const env = await http().post(`/api/v1/reminders/${first.id}/send`).send({}).expect(200);
    expect(env.body).toMatchObject({ status: 'sent', channel: 'simulated', sentBy: 'USR-01' });

    const other = await http().post(`/api/v1/reminders/${first.id}/send`).send({}).expect(409);
    expect(other.body.code).toBe('REMINDER_ALREADY_SENT');

    const regenerateResponse = await http().post('/api/v1/reminders/generate').send({ centerId: 'CEN-01', appointments: batch }).expect(200);
    expect(regenerateResponse.body.skippedBySent).toBe(1);

    const pending = await http().get('/api/v1/reminders?centerId=CEN-01&date=2026-12-17&status=pending').expect(200);
    expect(pending.body.total).toBe(3);
  });

  it('validates the input (400) and answers 404 for a non-existent reminder', async () => {
    await http().post('/api/v1/reminders/generate').send({ centerId: 'CEN-01', appointments: [] }).expect(400);
    await http().post('/api/v1/reminders/generate').send({ centerId: 'CEN-01', appointments: [{ appointmentId: 'X' }] }).expect(400);
    await http().get('/api/v1/reminders?centerId=CEN-01&date=tomorrow').expect(400);
    await http().post('/api/v1/reminders/999999/send').send({}).expect(404);
  });
});
