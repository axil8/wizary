import type { Env } from '../env';
import type { AiClient } from './client';
import { MockAiClient } from './mock';
import { AnthropicAiClient } from './anthropic';

/** Real Claude only when a key exists and AI_MODE is not "mock". Otherwise the deterministic mock. */
export function pickAiClient(env: Env): AiClient {
  if (env.AI_MODE !== 'mock' && env.ANTHROPIC_API_KEY) return new AnthropicAiClient(env.ANTHROPIC_API_KEY);
  return new MockAiClient();
}
