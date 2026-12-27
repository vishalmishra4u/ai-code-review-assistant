import { describe, expect, it } from 'vitest';
import { reviewRequestSchema, reviewResultSchema } from '../src/schemas/review.schema';

describe('review schemas', () => {
  it('accepts a valid diff request', () => {
    expect(reviewRequestSchema.safeParse({ diff: 'diff --git a/a.ts b/a.ts\n+const x = 1;' }).success).toBe(true);
  });
  it('rejects a short diff', () => {
    expect(reviewRequestSchema.safeParse({ diff: 'tiny' }).success).toBe(false);
  });
  it('rejects unknown request properties', () => {
    expect(reviewRequestSchema.safeParse({ diff: 'some sufficiently long diff', extra: true }).success).toBe(false);
  });
  it('validates structured findings', () => {
    const result = reviewResultSchema.safeParse({
      summary: 'One issue found.', overallRisk: 'high', positiveNotes: [], testingSuggestions: [],
      findings: [{ severity: 'high', category: 'bug', title: 'Null access', filePath: 'src/a.ts', lineNumber: 12,
        description: 'Value can be null.', recommendation: 'Guard the value.', confidence: 0.94 }]
    });
    expect(result.success).toBe(true);
  });
});
