import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { reviewRequestSchema } from '../schemas/review.schema';
import { reviewDiff } from '../services/review.service';

export async function createReview(req: Request, res: Response, next: NextFunction): Promise<void> {
  const parsed = reviewRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid request', details: parsed.error.flatten() });
    return;
  }
  if (parsed.data.diff.length > env.MAX_DIFF_CHARS) {
    res.status(413).json({ error: `Diff exceeds the ${env.MAX_DIFF_CHARS} character limit.` });
    return;
  }

  try {
    const startedAt = Date.now();
    const result = await reviewDiff(parsed.data);
    res.status(200).json({
      data: result,
      meta: { model: env.OPENAI_MODEL, durationMs: Date.now() - startedAt }
    });
  } catch (error) {
    next(error);
  }
}
