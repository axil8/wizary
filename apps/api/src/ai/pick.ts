import type { Env } from '../env';
import type { AiClient } from './client';
import { MockAiClient } from './mock';
import { AnthropicAiClient } from './anthropic';
import { SplitAiClient, WorkersAiPhotoReader } from './workers';

/**
 * AI_MODE "mock" → always the deterministic mock.
 * Photo reading (Z25): the cheap Workers AI model when the AI binding exists, unless PHOTO_ENGINE is "claude";
 * otherwise Claude when a key exists, otherwise the mock. The tutor: Claude when a key exists, otherwise the mock.
 * Neither path is reachable until its module is switched on AND its server setting is "1" (lib/modules.ts).
 */
export function pickAiClient(env: Env): AiClient {
  if (env.AI_MODE === 'mock') return new MockAiClient();
  const talker: AiClient = env.ANTHROPIC_API_KEY ? new AnthropicAiClient(env.ANTHROPIC_API_KEY) : new MockAiClient();
  if (env.AI && env.PHOTO_ENGINE !== 'claude') return new SplitAiClient(new WorkersAiPhotoReader(env.AI), talker);
  return talker;
}
