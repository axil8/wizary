// Real Claude client. Only constructed when ANTHROPIC_API_KEY is set (see pick.ts).
// Routing: photo marking → Sonnet (vision + careful multi-step judgement); tutor → Haiku (cheap, short).
// Both are fallbacks now: photo reading and the tutor run on Workers AI unless PHOTO_ENGINE / TUTOR_ENGINE = "claude".
// Model IDs and prices checked against the Claude API reference on 2026-12-03.
import Anthropic from '@anthropic-ai/sdk';
import * as v from 'valibot';
import type { AiClient, MarkInput, TutorInput, Usage } from './client';
import { MARKING_SCHEMA, MARKING_SYSTEM, TUTOR_SCHEMA, renderReference } from './prompts';
import { SOCRATIC_SYSTEM, renderTutorContext } from './socratic';

export const MODELS = {
  marking: 'claude-sonnet-5-5',
  tutor: 'claude-haiku-5-5',
} as const;

/** USD per million tokens: input, output, cache read, cache write (5-minute TTL ≈ 1.25× input). */
const PRICES: Record<string, { in: number; out: number; cacheRead: number; cacheWrite: number }> = {
  'claude-sonnet-5-5': { in: 2, out: 10, cacheRead: 0.1, cacheWrite: 2.5 },
  'claude-haiku-5-5': { in: 0.1, out: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
};

const MarkingOut = v.object({
  unreadable: v.boolean(),
  summary: v.string(),
  steps: v.array(v.object({ order: v.number(), awarded: v.number(), reason: v.string(), fix: v.nullable(v.string()) })),
});
const TutorOut = v.object({ reply: v.string(), off_topic: v.boolean() });

function usageOf(model: string, u: Anthropic.Usage): Usage {
  const p = PRICES[model] ?? { in: 0, out: 0, cacheRead: 0, cacheWrite: 0 };
  const cr = u.cache_read_input_tokens ?? 0;
  const cw = u.cache_creation_input_tokens ?? 0;
  const micro = u.input_tokens * p.in + u.output_tokens * p.out + cr * p.cacheRead + cw * p.cacheWrite; // USD per MTok × tokens = micro-USD
  return { engine: model, inputTokens: u.input_tokens + cr + cw, outputTokens: u.output_tokens, costMicroUsd: Math.round(micro) };
}

function jsonText(msg: Anthropic.Message): unknown {
  if (msg.stop_reason === 'refusal') throw new Error('model_refusal');
  if (msg.stop_reason === 'max_tokens') throw new Error('model_truncated');
  const text = msg.content.find((b): b is Anthropic.TextBlock => b.type === 'text');
  if (!text) throw new Error('model_no_text');
  return JSON.parse(text.text);
}

function toBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export class AnthropicAiClient implements AiClient {
  readonly engine = MODELS.marking;
  private client: Anthropic;

  constructor(apiKey: string, opts: { fetch?: typeof fetch } = {}) {
    this.client = new Anthropic({ apiKey, maxRetries: 2, timeout: 60_000, ...(opts.fetch ? { fetch: opts.fetch } : {}) });
  }

  async mark(input: MarkInput) {
    const image: Anthropic.ImageBlockParam = input.image.url
      ? { type: 'image', source: { type: 'url', url: input.image.url } }
      : {
          type: 'image',
          source: {
            type: 'base64',
            media_type: input.image.mediaType as 'image/jpeg' | 'image/png' | 'image/webp',
            data: toBase64(input.image.bytes),
          },
        };
    const msg = await this.client.messages.create({
      model: MODELS.marking,
      max_tokens: 4000,
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: MARKING_SCHEMA as unknown as Record<string, unknown> } },
      system: [{ type: 'text', text: MARKING_SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages: [
        {
          role: 'user',
          content: [
            // The reference is per question: cache it too, so re-marks of the same question are cheap.
            { type: 'text', text: renderReference(input.questionMd, input.marks, input.steps), cache_control: { type: 'ephemeral' } },
            image,
            { type: 'text', text: "Mark the student's work in the photo against the reference steps." },
          ],
        },
      ],
    });
    const out = v.parse(MarkingOut, jsonText(msg));
    return { result: out, usage: usageOf(MODELS.marking, msg.usage) };
  }

  async tutor(input: TutorInput) {
    const messages: Anthropic.MessageParam[] = [
      { role: 'user', content: [{ type: 'text', text: renderTutorContext(input.questionMd, input.steps, input.policy) }] },
      { role: 'assistant', content: 'فهمت السؤال والحل. شنو سؤالك؟' },
    ];
    for (const t of input.history.slice(-6)) messages.push({ role: t.role, content: t.text });
    messages.push({ role: 'user', content: input.message });
    const msg = await this.client.messages.create({
      model: MODELS.tutor,
      max_tokens: 1200,
      output_config: { effort: 'low', format: { type: 'json_schema', schema: TUTOR_SCHEMA as unknown as Record<string, unknown> } },
      system: [{ type: 'text', text: SOCRATIC_SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages,
    });
    const out = v.parse(TutorOut, jsonText(msg));
    return { text: out.reply, offTopic: out.off_topic, usage: usageOf(MODELS.tutor, msg.usage) };
  }
}
