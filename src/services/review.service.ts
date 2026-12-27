import { zodTextFormat } from 'openai/helpers/zod';
import { env } from '../config/env';
import { reviewResultSchema, type ReviewRequest, type ReviewResult } from '../schemas/review.schema';
import { buildReviewInput, REVIEW_SYSTEM_PROMPT } from './review.prompt';
import { getOpenAIClient } from './openai.client';

export interface ReviewServiceOptions {
  createReview?: (input: ReviewRequest) => Promise<ReviewResult>;
}

export async function reviewDiff(input: ReviewRequest): Promise<ReviewResult> {
  const client = getOpenAIClient();
  const response = await client.responses.parse({
    model: env.OPENAI_MODEL,
    instructions: REVIEW_SYSTEM_PROMPT,
    input: buildReviewInput(input),
    text: { format: zodTextFormat(reviewResultSchema, 'code_review') },
    store: false
  });

  if (response.status !== 'completed') {
    throw new Error(`The model did not complete the review (status: ${response.status}).`);
  }
  if (!response.output_parsed) {
    throw new Error('The model returned no structured review. Please retry.');
  }
  return reviewResultSchema.parse(response.output_parsed);
}
