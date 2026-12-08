import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../index.js';
import { analyzePriority } from '../utils/priority.js';
import { findSimilarOpenComplaints } from '../utils/duplicates.js';

describe('Backend API & Utilities', () => {
  it('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('POST /api/auth/register rejects invalid payload with 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'not-an-email', rollNo: '', password: '12' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });

  it('GET /api/auth/me returns 401 without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('server analyzePriority flags critical hazards', () => {
    const res = analyzePriority({
      title: 'Sparking panel',
      description: 'Short circuit',
      category: 'Electrical',
      supportCount: 1,
    });
    expect(res.priority).toBe('Critical');
  });

  it('findSimilarOpenComplaints detects keyword overlap', () => {
    const matches = findSimilarOpenComplaints(
      [{ complaintId: 'CF-2026-0001', title: 'Sparking panel in Library', description: 'Burning smell' }],
      { title: 'Sparking electrical panel', description: 'Library reading hall' }
    );
    expect(matches.length).toBe(1);
  });
});
