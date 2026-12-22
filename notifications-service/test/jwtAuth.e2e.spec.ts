import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { authorizedClient, createTestApp, tokenFor } from './support/testApp';

describe('JWT authentication', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());
  const route = '/api/v1/reminders?centerId=CEN-01&date=2026-12-17';

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('rejects a request without token (401)', async () => {
    const response = await http().get(route).expect(401);
    expect(response.body.code).toBe('INVALID_TOKEN');
  });

  it('rejects a token that is not signed by the BFF (401)', async () => {
    await http().get(route).set('authorization', 'Bearer a.b.c').expect(401);
  });

  it('rejects an expired token with its own code (401)', async () => {
    const response = await http()
      .get(route)
      .set('authorization', `Bearer ${tokenFor('secretary', { exp: 1 })}`)
      .expect(401);
    expect(response.body.code).toBe('EXPIRED_TOKEN');
  });

  it('rejects a token for another audience (401)', async () => {
    await http()
      .get(route)
      .set('authorization', `Bearer ${tokenFor('secretary', { aud: ['otro'] })}`)
      .expect(401);
  });

  it('rejects the service role where only users are allowed (403)', async () => {
    const response = await authorizedClient(app, 'service').get(route).expect(403);
    expect(response.body.code).toBe('FORBIDDEN_ROLE');
  });

  it('accepts a valid user token', async () => {
    await authorizedClient(app, 'secretary').get(route).expect(200);
  });

  it('keeps health public', async () => {
    await http().get('/health/live').expect(200);
  });
});
