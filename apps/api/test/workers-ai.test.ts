// Z25: the cheap photo reader on Workers AI, with a fake AI binding (no network, no neurons).
import { describe, expect, it } from 'vitest';
import { PHOTO_MODEL, PHOTO_READ_ASK, WorkersAiPhotoReader, answerText, englishDigits, parseAnswer, toMarking } from '../src/ai/workers';
import { pickAiClient } from '../src/ai/pick';

const steps = [
  { order: 1, textMd: '$(x-2)(x-3)=0$', marks: 2 },
  { order: 2, textMd: '$x=2$', marks: 1 },
  { order: 3, textMd: '$x=3$', marks: 1 },
];
const input = { questionId: 'q', questionMd: 'حل $x^2-5x+6=0$', marks: 4, steps, image: { bytes: new Uint8Array([1, 2, 3]), mediaType: 'image/jpeg', sha256: 'a'.repeat(64) } };

function fakeAi(reply: unknown) {
  const calls: { model: string; input: any }[] = [];
  return { calls, ai: { run: async (model: string, input: Record<string, unknown>) => (calls.push({ model, input }), reply) } };
}

describe('WorkersAiPhotoReader', () => {
  it('sends the tested prompt, the reference and the photo to Gemma 4 with thinking off', async () => {
    const { ai, calls } = fakeAi({ response: '{"unreadable": false, "steps": [{"order": 1, "read": "(x-2)(x-3)=0", "awarded": 2}, {"order": 2, "read": "x=2", "awarded": 1}, {"order": 3, "read": "x=4", "awarded": 0}], "summary": "x"}', usage: { prompt_tokens: 900, completion_tokens: 80 } });
    const out = await new WorkersAiPhotoReader(ai).mark(input);
    expect(calls[0]!.model).toBe(PHOTO_MODEL);
    expect(calls[0]!.model).toBe('@cf/google/gemma-4-26b-a4b-it');
    const req = calls[0]!.input;
    expect(req.chat_template_kwargs).toEqual({ enable_thinking: false });
    expect(req.temperature).toBe(0);
    expect(req.messages[1].content[0].text).toContain('Step 1 [2 marks]');
    expect(req.messages[1].content[0].text).toContain(PHOTO_READ_ASK);
    expect(req.messages[1].content[1]).toEqual({ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,AQID' } });
    expect(out.result.steps.map((s) => s.awarded)).toEqual([2, 1, 0]);
    expect(out.result.steps[2]!.reason).toContain('x=4');
    expect(out.result.steps[2]!.fix).toBe('$x=3$'); // the stored step, not model text
    expect(out.result.summary).toBe('حلّك قريب. راجع الخطوة 3.');
    expect(out.usage).toMatchObject({ engine: PHOTO_MODEL, inputTokens: 900, outputTokens: 80 });
    expect(out.usage.costMicroUsd).toBeLessThan(200); // about $0.00012 a photo
  });

  it('reads chat-style answers, fenced JSON, think blocks and trailing commas', () => {
    expect(answerText({ choices: [{ message: { content: 'hi' } }] })).toBe('hi');
    expect(() => answerText({})).toThrow('model_no_text');
    expect(parseAnswer('<think>{"no":1}</think>```json\n{"unreadable": true, "steps": [],}\n```')).toEqual({ unreadable: true, steps: [] });
    expect(() => parseAnswer('sorry')).toThrow('model_bad_json');
  });

  it('never trusts the model past the mark scheme', () => {
    const m = toMarking({ steps: [{ order: 1, awarded: 9, read: '' }, { order: 2, awarded: -3, read: 'x=٢' }, { order: 7, awarded: 5 }] }, steps);
    expect(m.steps.map((s) => s.awarded)).toEqual([2, 0, 0]);
    expect(m.steps[1]!.reason).toContain('x=2'); // English digits only
    expect(m.steps[2]!.reason).toBe('ما لقينا هذه الخطوة في الصورة.');
    expect(toMarking({ unreadable: true }, steps)).toMatchObject({ unreadable: true, steps: [] });
    expect(toMarking({ steps: steps.map((s) => ({ order: s.order, awarded: s.marks, read: 'ok' })) }, steps).summary).toBe('حل كامل. أحسنت.');
    expect(englishDigits('٣ و ۴')).toBe('3 و 4');
  });

  it('is picked for photos only when the AI binding exists; the tutor stays on its own engine', () => {
    const ai = fakeAi({}).ai;
    expect(pickAiClient({ AI: ai } as any).engine).toBe(PHOTO_MODEL);
    expect(pickAiClient({ AI: ai, AI_MODE: 'mock' } as any).engine).toBe('mock');
    expect(pickAiClient({ AI: ai, PHOTO_ENGINE: 'claude', ANTHROPIC_API_KEY: 'k' } as any).engine).toBe('claude-sonnet-5-5');
    expect(pickAiClient({ ANTHROPIC_API_KEY: 'k' } as any).engine).toBe('claude-sonnet-5-5');
  });
});
