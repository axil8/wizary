import type { Env } from '../env';
import type { AiClient } from './client';
import { MockAiClient } from './mock';
import { AnthropicAiClient } from './anthropic';
import { SplitAiClient, WorkersAiPhotoReader } from './workers';
import { WorkersAiTutor } from './socratic';

/**
 * AI_MODE "mock" → always the deterministic mock.
 * Photo reading (Z25) and the Socratic tutor (Z28): the cheap Workers AI model when the AI binding exists, unless
 * PHOTO_ENGINE / TUTOR_ENGINE is "claude"; otherwise Claude when a key exists, otherwise the mock.
 * Neither path is reachable until its module is switched on AND its server setting is "1" (lib/modules.ts).
 */
export function pickAiClient(env: Env): AiClient {
  if (env.AI_MODE === 'mock') return new MockAiClient();
  const claude: AiClient = env.ANTHROPIC_API_KEY ? new AnthropicAiClient(env.ANTHROPIC_API_KEY) : new MockAiClient();
  const marker = env.AI && env.PHOTO_ENGINE !== 'claude' ? new WorkersAiPhotoReader(env.AI) : claude;
  const talker = tutorOnWorkersAi(env) ? new WorkersAiTutor(env.AI!) : claude;
  return new SplitAiClient(marker, talker);
}

/** True when tutor turns spend the shared Workers AI free allowance (and so count against LIMITS.tutorTurnsPerDay). */
export function tutorOnWorkersAi(env: Env): boolean {
  return env.AI_MODE !== 'mock' && !!env.AI && env.TUTOR_ENGINE !== 'claude';
}
