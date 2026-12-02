import request from 'supertest';
import type { ApiErrorBody, HealthResponse } from '@tsa-hub/shared';
import { createApp } from '../src/app.ts';

const app = createApp({ clientOrigins: ['http://localhost:5173'] });

describe('GET /api/health', () => {
  it('returns ok with uptime and db status', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    const body = res.body as HealthResponse;
    expect(body.status).toBe('ok');
    expect(typeof body.uptimeSeconds).toBe('number');
    // No DB connection in this test, which the health check must report honestly.
    expect(body.db).toBe('disconnected');
  });

  it('sets security headers via helmet', async () => {
    const res = await request(app).get('/api/health');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('allows the configured client origin with credentials', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('does not allow other origins', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'https://evil.example');

    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('sends rate-limit headers', async () => {
    const res = await request(app).get('/api/health');

    expect(res.headers['ratelimit-policy']).toBeDefined();
  });
});

describe('unknown routes', () => {
  it('return a 404 in the standard error shape', async () => {
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect((res.body as ApiErrorBody).error.code).toBe('NOT_FOUND');
  });
});
