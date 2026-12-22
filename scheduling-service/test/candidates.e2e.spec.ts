import { INestApplication } from '@nestjs/common';
import { DbService } from '@/shared/infrastructure/database/prisma/db.service';
import { createTestApp, authorizedClient } from './support/testApp';

describe('US-3 · who to offer the slot to (real Postgres)', () => {
  let app: INestApplication;
  let db: DbService;
  const http = () => authorizedClient(app, 'secretary');

  const cancel = async (appointmentId: string) => {
    const response = await http().patch(`/api/v1/appointments/${appointmentId}/status`).send({ status: 'cancelled' }).expect(200);
    return response.body.releasedSlot.id as number;
  };

  beforeAll(async () => {
    app = await createTestApp();
    db = app.get(DbService);
  });
  afterAll(async () => app.close());

  it('CA1: Cardiología slot → first PAC-022, then PAC-014; PAC-070 (other center) does not appear', async () => {
    const slotId = await cancel('CIT-0068');
    const { body } = await http().get(`/api/v1/slots/${slotId}/candidates?limit=50`).expect(200);
    const ids = body.candidates.map((candidate: any) => candidate.patientId);
    expect(ids.slice(0, 2)).toEqual(['PAC-022', 'PAC-014']);
    expect(ids).not.toContain('PAC-070');
    expect(ids.indexOf('PAC-031')).toBeGreaterThan(1);
    expect(body.candidates[0].reason).toContain('Prioridad Alta');
  });

  it('R3: the candidates come ordered by clinical priority, then by seniority', async () => {
    const slotId = await cancel('CIT-0088');
    const { body } = await http().get(`/api/v1/slots/${slotId}/candidates?limit=50`).expect(200);
    const rank: Record<string, number> = { High: 1, Medium: 2, Low: 3 };
    const keys = body.candidates.map((candidate: any) => `${rank[candidate.priority]}|${candidate.entryDate}|${candidate.patientId}`);
    expect(keys).toEqual([...keys].sort());
  });

  it('R4: whoever has another appointment at that time is skipped (PAC-060 by CIT-0086) and shows up as skipped', async () => {
    const slot = await db.client.slot.findUnique({ where: { appointmentId: 'CIT-0088' }, select: { id: true } });
    const { body } = await http().get(`/api/v1/slots/${slot!.id}/candidates`).expect(200);
    expect(body.candidates[0].patientId).toBe('PAC-061');
    expect(body.skipped).toEqual(
      expect.arrayContaining([expect.objectContaining({ patientId: 'PAC-060', reason: expect.stringContaining('CIT-0086') })]),
    );
  });

  it('a non-existent slot answers 404 and one with an invalid id in the route answers 400', async () => {
    await http().get('/api/v1/slots/999999/candidates').expect(404);
    await http().get('/api/v1/slots/abc/candidates').expect(400);
  });

  it('paginated waitlist in R3 order', async () => {
    const { body } = await http().get('/api/v1/waitlist?centerId=CEN-01&specialtyCode=3&pageSize=3').expect(200);
    expect(body.items).toHaveLength(3);
    expect(body.items.map((item: any) => item.patientId).slice(0, 2)).toEqual(['PAC-022', 'PAC-014']);
    expect(body.total).toBeGreaterThanOrEqual(9);
  });
});
