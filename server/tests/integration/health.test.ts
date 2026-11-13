import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';

describe('GET /api/v1/health', () => {
  const app = createApp();

  it('should return 200 with standard health check envelope', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(response.body.data).toHaveProperty('status');
    expect(response.body.data).toHaveProperty('service', 'urbanmate-server');
    expect(response.body.data).toHaveProperty('version', '1.0.0');
    expect(response.body.data).toHaveProperty('database');
  });

  it('should return 404 for unknown endpoints with standard error format', async () => {
    const response = await request(app).get('/api/v1/non-existent-route');

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('success', false);
    expect(response.body.error).toHaveProperty('code', 'NOT_FOUND');
    expect(response.body.error).toHaveProperty('message');
    expect(response.body.error).toHaveProperty('timestamp');
  });

  it('should return 200 on root path with discovery information', async () => {
    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('success', true);
    expect(response.body.data).toHaveProperty('name', 'UrbanMate API');
  });

  it('should serve the OpenAPI specification at /api/v1/docs/openapi.yaml', async () => {
    const response = await request(app).get('/api/v1/docs/openapi.yaml');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/yaml');
    expect(response.text).toContain('openapi: 3.0.3');
    expect(response.text).toContain('UrbanMate API');
  });
});

