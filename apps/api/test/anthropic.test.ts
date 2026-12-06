// Contract test for the real Claude client with a fake fetch: no network, no key.
import { describe, expect, it } from 'vitest';
import { AnthropicAiClient, MODELS } from '../src/ai/anthropic';
import { pickAiClient } from '../src/ai/pick';

function fakeFetch(reply: unknown, captured: { body?: any; url?: string; headers?: Headers }) {
  return (async (url: any, init: any) => {
    captured.url = String(url);
    captured.headers = new Headers(init.headers);
    captured.body = JSON.parse(init.body);
    return new Response(
      JSON.stringify({
        id: 'msg_test', type: 'message', role: 'assistant', model: captured.body.model, stop_reason: 'end_turn', stop_sequence: null,
        content: [{ type: 'text', text: JSON.stringify(reply) }],
        usage: { input_tokens: 1000, output_tokens: 200, cache_read_input_tokens: 500, cache_creation_input_tokens: 0 },
      }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    );
  }) as typeof fetch;
}

const steps = [{ order: 1, textMd: '$(x-2)(x-3)=0$', marks: 2 }, { order: 2, textMd: '$x=2$', marks: 1 }];

describe('AnthropicAiClient', () => {
  it('sends a Sonnet marking request with the mark scheme, the photo and caching', async () => {
    const cap: { body?: any } = {};
    const reply = { unreadable: false, summary: 'جيد', steps: [{ order: 1, awarded: 2, reason: 'صحيح', fix: null }, { order: 2, awarded: 0, reason: 'ناقص', fix: '$x=2$' }] };
    const client = new AnthropicAiClient('sk-test', { fetch: fakeFetch(reply, cap) });
    const out = await client.mark({ questionId: 'q', questionMd: 'حل $x^2-5x+6=0$', marks: 3, steps, image: { bytes: new Uint8Array([1, 2, 3]), mediaType: 'image/jpeg', sha256: 'a'.repeat(64) } });
    expect(cap.body.model).toBe(MODELS.marking);
    expect(cap.body.model).toBe('claude-sonnet-5-5');
    expect(cap.body.output_config.format.type).toBe('json_schema');
    expect(cap.body.system[0].cache_control).toEqual({ type: 'ephemeral' });
    const content = cap.body.messages[0].content;
    expect(content[0].text).toContain('Step 1 [2 marks]');
    expect(content[1]).toMatchObject({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: 'AQID' } });
    expect(out.result.steps[1]!.awarded).toBe(0);
    // 1000 in × $2 + 200 out × $10 + 500 cache-read × $0.10 per MTok = 4,050 micro-USD
    expect(out.usage.costMicroUsd).toBe(4050);
  });

  it('uses an image URL when given one, and routes the tutor to Haiku', async () => {
    const cap: { body?: any } = {};
    const client = new AnthropicAiClient('sk-test', { fetch: fakeFetch({ unreadable: true, summary: '', steps: [] }, cap) });
    await client.mark({ questionId: 'q', questionMd: 'x', marks: 3, steps, image: { bytes: new Uint8Array(), mediaType: 'image/jpeg', sha256: 'a', url: 'https://wizary.example/api/img/t' } });
    expect(cap.body.messages[0].content[1].source).toEqual({ type: 'url', url: 'https://wizary.example/api/img/t' });
    const cap2: { body?: any } = {};
    const tutor = new AnthropicAiClient('sk-test', { fetch: fakeFetch({ reply: 'لأن…', off_topic: false }, cap2) });
    const t = await tutor.tutor({ questionMd: 'x', steps, history: [], message: 'ليش؟', policy: { solutionUnlocked: false, openedHints: [], hintTotal: 3 } });
    expect(cap2.body.model).toBe('claude-haiku-5-5');
    expect(cap2.body.system[0].text).toContain('Socratic tutor');
    expect(cap2.body.messages[0].content[0].text).toContain('SOLUTION STATUS: LOCKED');
    expect(t.text).toBe('لأن…');
  });

  it('rejects malformed model output instead of trusting it', async () => {
    const client = new AnthropicAiClient('sk-test', { fetch: fakeFetch({ nope: true }, {}) });
    await expect(client.mark({ questionId: 'q', questionMd: 'x', marks: 3, steps, image: { bytes: new Uint8Array(), mediaType: 'image/jpeg', sha256: 'a' } })).rejects.toThrow();
  });

  it('is only picked when a key exists and AI_MODE is not mock', () => {
    expect(pickAiClient({} as any).engine).toBe('mock');
    expect(pickAiClient({ ANTHROPIC_API_KEY: 'k', AI_MODE: 'mock' } as any).engine).toBe('mock');
    expect(pickAiClient({ ANTHROPIC_API_KEY: 'k', AI_MODE: 'auto' } as any).engine).toBe('claude-sonnet-5-5');
  });
});
