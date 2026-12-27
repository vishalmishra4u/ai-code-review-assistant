import { z } from 'zod';

export const reviewRequestSchema = z.object({
  diff: z.string().trim().min(10, 'diff must contain at least 10 characters'),
  language: z.string().trim().max(50).optional(),
  context: z.string().trim().max(4_000).optional(),
  focus: z.array(z.enum(['bugs', 'security', 'performance', 'maintainability', 'tests'])).max(5).optional()
}).strict();

export const findingSchema = z.object({
  severity: z.enum(['critical', 'high', 'medium', 'low', 'info']),
  category: z.enum(['bug', 'security', 'performance', 'maintainability', 'testing']),
  title: z.string(),
  filePath: z.string(),
  lineNumber: z.number().int().positive().nullable(),
  description: z.string(),
  recommendation: z.string(),
  confidence: z.number().min(0).max(1)
});

export const reviewResultSchema = z.object({
  summary: z.string(),
  overallRisk: z.enum(['critical', 'high', 'medium', 'low']),
  findings: z.array(findingSchema),
  positiveNotes: z.array(z.string()),
  testingSuggestions: z.array(z.string())
});

export type ReviewRequest = z.infer<typeof reviewRequestSchema>;
export type ReviewResult = z.infer<typeof reviewResultSchema>;
