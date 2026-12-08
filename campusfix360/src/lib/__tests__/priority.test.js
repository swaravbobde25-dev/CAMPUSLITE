import { describe, it, expect } from 'vitest';
import { analyzePriority } from '../priority';

describe('analyzePriority', () => {
  it('flags critical safety hazards as Critical and Urgent', () => {
    const res = analyzePriority({
      title: 'Sparking distribution board in Library',
      description: 'Short circuit and burning smell near reading hall',
      category: 'Electrical',
      supportCount: 1,
    });
    expect(res.priority).toBe('Critical');
    expect(res.isUrgent).toBe(true);
    expect(res.score).toBeLessThanOrEqual(100);
    expect(res.reason).toContain('sparking');
  });

  it('flags high-impact keywords as High and Urgent', () => {
    const res = analyzePriority({
      title: 'Water pipe leaking in corridor',
      description: 'Floor is slippery near room 102',
      category: 'Water',
      supportCount: 1,
    });
    expect(res.priority).toBe('High');
    expect(res.isUrgent).toBe(true);
  });

  it('escalates priority when many students support the issue', () => {
    const low = analyzePriority({
      title: 'Chair squeaking',
      description: 'Minor noise in hall',
      category: 'Furniture',
      supportCount: 1,
    });
    const escalated = analyzePriority({
      title: 'Chair squeaking',
      description: 'Minor noise in hall',
      category: 'Furniture',
      supportCount: 12,
    });
    expect(low.priority).toBe('Low');
    expect(escalated.score).toBeGreaterThan(low.score);
    expect(escalated.reason).toContain('12');
  });

  it('clamps score at 100 even with multiple critical keywords', () => {
    const res = analyzePriority({
      title: 'Fire smoke sparking short circuit',
      description: 'Flooding burst pipe gas leak',
      category: 'Electrical',
      supportCount: 20,
    });
    expect(res.score).toBe(100);
  });
});
