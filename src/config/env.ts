import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),
  MAX_DIFF_CHARS: z.coerce.number().int().positive().default(20_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(30)
});

export const env = envSchema.parse(process.env);
