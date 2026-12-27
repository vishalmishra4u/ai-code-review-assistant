import OpenAI from 'openai';
import { env } from '../config/env';

let client: OpenAI | undefined;

export function getOpenAIClient(): OpenAI {
  if (!env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured. Add it to your .env file.');
  }
  client ??= new OpenAI({ apiKey: env.OPENAI_API_KEY, timeout: 45_000, maxRetries: 2 });
  return client;
}

// Test seam: allows tests to inject a fake client without making network calls.
export function setOpenAIClientForTests(fakeClient?: OpenAI): void {
  client = fakeClient;
}
