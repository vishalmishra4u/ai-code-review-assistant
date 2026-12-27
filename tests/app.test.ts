import { afterAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import * as reviewService from '../src/services/review.service';

const validRequest = { diff: 'diff --git a/src/a.ts b/src/a.ts\n--- a/src/a.ts\n+++ b/src/a.ts\n@@ -1 +1,2 @@\n const x = 1;\n+console.log(x);' };

afterAll(() => vi.restoreAllMocks());

describe('HTTP API', () => {
  it('returns health status', async () => {
    const response = await request(app).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });
  it('rejects invalid review payloads', async () => {
    const response = await request(app).post('/api/v1/reviews').send({ diff: 'x' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Invalid request');
  });
  it('returns a structured review', async () => {
    vi.spyOn(reviewService, 'reviewDiff').mockResolvedValue({
      summary: 'Looks good overall.', overallRisk: 'low', findings: [],
      positiveNotes: ['Input is validated.'], testingSuggestions: ['Add an integration test.']
    });
    const response = await request(app).post('/api/v1/reviews').send(validRequest);
    expect(response.status).toBe(200);
    expect(response.body.data.overallRisk).toBe('low');
    expect(response.body.meta.model).toBeTruthy();
  });
  it('handles review provider failures', async () => {
    vi.spyOn(reviewService, 'reviewDiff').mockRejectedValue(new Error('provider unavailable'));
    const response = await request(app).post('/api/v1/reviews').send(validRequest);
    expect(response.status).toBe(500);
    expect(response.body.error).toBe('Internal server error');
  });
});
