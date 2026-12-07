// Z28: the Socratic tutor. The model is faked; what is tested is the part plain code owns:
// the rules sent, the lock taken from the server's record, the answer guard, the cap and the cost.
import { describe, expect, it } from 'vitest';
import { GUARDED_REPLY, SOCRATIC_SYSTEM, TUTOR_MODEL, WorkersAiTutor, endsWithQuestion, givenAwayStep, normalize, parseTutorReply, renderTutorContext, tutorCostMicroUsd } from '../src/ai/socratic';
import { pickAiClient, tutorOnWorkersAi } from '../src/ai/pick';

const steps = [
  { order: 1, textMd: '$(x-2)(x-3)=0$', marks: 2 },
  { order: 2, textMd: '$x=2$', marks: 1 },
  { order: 3, textMd: '$x=3$', marks: 1 },
];
const question = 'حل المعادلة $x^2-5x+6=0$';
const locked = { solutionUnlocked: false, openedHints: [], hintTotal: 3 };

function fakeAi(reply: unknown) {
  const calls: { model: string; input: any }[] = [];
  return { calls, ai: { run: async (model: string, input: Record<string, unknown>) => (calls.push({ model, input }), reply) } };
}

describe('answer guard', () => {
  it('catches a locked result however it is written', () => {
    expect(givenAwayStep('الجواب $x = 3$ أكيد', steps, [question])).toBe(3);
    expect(givenAwayStep('إذن x=٢', steps, [question])).toBe(2); // Arabic-Indic digits too
    expect(givenAwayStep('حلّلها إلى $(x - 2)(x - 3) = 0$', steps, [question])).toBe(1);
  });

  it('lets questions through, and what the student can already see', () => {
    expect(givenAwayStep('شنو العددين اللي حاصل ضربهم 6 ومجموعهم 5؟', steps, [question])).toBeNull();
    expect(givenAwayStep('إذا عوّضت $x=30$ شنو يصير؟', steps, [question])).toBeNull(); // "=3" is not "=30"
    expect(givenAwayStep('المعادلة تساوي $=0$ مثل ما مكتوب', steps, [question])).toBeNull(); // "=0" is in the question
    const hint = 'حلّل الطرف الأيسر: $(x-2)(x-3)=0$';
    expect(givenAwayStep('لاحظ $(x-2)(x-3)=0$ من التلميح، شنو بعدها؟', steps, [question, hint])).toBeNull();
  });

  it('catches a prose step copied out, for text subjects', () => {
    const prose = [{ order: 1, textMd: 'السبب الرئيسي هو انخفاض الضغط الجوي فوق المحيط بسبب ارتفاع الحرارة', marks: 2 }];
    expect(givenAwayStep('الجواب: السبب الرئيسي هو انخفاض الضغط الجوي فوق المحيط', prose, ['اذكر سبب تكوّن الأعاصير'])).toBe(1);
    expect(givenAwayStep('شنو يصير للهواء لما يسخن؟', prose, ['اذكر سبب تكوّن الأعاصير'])).toBeNull();
  });

  it('normalizes spacing, dollars, braces, vowel marks and digits', () => {
    expect(normalize('$\\frac{1}{2} \\cdot x$ = ٣')).toBe('\\frac12*x=3');
    expect(normalize('السَّبَبُ')).toBe('السبب');
  });
});

describe('the Socratic rules and the lock', () => {
  it('sends the rules, the lock and only the hints this student opened', () => {
    expect(SOCRATIC_SYSTEM).toContain('exactly ONE question');
    expect(SOCRATIC_SYSTEM).toContain('do not give the right answer');
    const ctx = renderTutorContext(question, steps, { solutionUnlocked: false, openedHints: ['ابدأ بالتحليل'], hintTotal: 3 });
    expect(ctx).toContain('SOLUTION STATUS: LOCKED');
    expect(ctx).toContain('(1 of 3)');
    expect(ctx).toContain('ابدأ بالتحليل');
    expect(ctx).toContain('Step 1 [2 marks]');
    expect(renderTutorContext(question, steps, { ...locked, solutionUnlocked: true })).toContain('already seen the worked solution');
  });

  it('Z29: carries the textbook method when the topic has one, nothing when not', () => {
    const book = { steps: ['أخرج العامل المشترك أولاً.', 'حلّل ما بقي.'], terms: [{ term: 'العامل المشترك', meaning: 'x' }] };
    const ctx = renderTutorContext(question, steps, { ...locked, bookMethod: book });
    expect(ctx).toContain("HOW THE STUDENT'S TEXTBOOK TEACHES THIS");
    expect(ctx).toContain('1. أخرج العامل المشترك أولاً.');
    expect(ctx).toContain('العامل المشترك');
    expect(renderTutorContext(question, steps, locked)).not.toContain('TEXTBOOK');
  });

  it('counts replies that end in a question', () => {
    expect(endsWithQuestion('صح. وليش؟')).toBe(true);
    expect(endsWithQuestion('Why? ')).toBe(true);
    expect(endsWithQuestion('هذا هو الحل.')).toBe(false);
  });

  it('reads the reply as JSON, fenced JSON or plain text, in English digits', () => {
    expect(parseTutorReply('```json\n{"reply": "كم ٣ + ٢؟", "off_topic": false,}\n```')).toEqual({ reply: 'كم 3 + 2؟', offTopic: false });
    expect(parseTutorReply('<think>x</think>{"reply":"أقدر أساعدك بهذا السؤال فقط.","off_topic":true}')).toEqual({ reply: 'أقدر أساعدك بهذا السؤال فقط.', offTopic: true });
    expect(parseTutorReply('شنو جرّبت؟')).toEqual({ reply: 'شنو جرّبت؟', offTopic: false });
    expect(() => parseTutorReply('{"nope": 1}')).toThrow('model_bad_json');
  });
});

describe('WorkersAiTutor', () => {
  it('runs on Gemma 4 with thinking off, keeps 6 turns of history and costs about $0.0002 a turn', async () => {
    const { ai, calls } = fakeAi({ response: '{"reply": "شنو العددين اللي حاصل ضربهم 6؟", "off_topic": false}', usage: { prompt_tokens: 1800, completion_tokens: 150 } });
    const history = Array.from({ length: 8 }, (_, i) => ({ role: (i % 2 ? 'assistant' : 'user') as 'user' | 'assistant', text: `t${i}` }));
    const out = await new WorkersAiTutor(ai).tutor({ questionMd: question, steps, history, message: 'ما عرفت أبدأ', policy: locked });
    expect(calls[0]!.model).toBe(TUTOR_MODEL);
    const req = calls[0]!.input;
    expect(req.chat_template_kwargs).toEqual({ enable_thinking: false });
    expect(req.messages[0]).toEqual({ role: 'system', content: SOCRATIC_SYSTEM });
    expect(req.messages[1].content).toContain('LOCKED');
    expect(req.messages.filter((m: any) => /^t\d$/.test(m.content))).toHaveLength(6);
    expect(req.messages.at(-1).content).toContain('ما عرفت أبدأ');
    expect(out.text).toBe('شنو العددين اللي حاصل ضربهم 6؟');
    expect(out.usage.costMicroUsd).toBe(tutorCostMicroUsd(1800, 150));
    expect(out.usage.costMicroUsd).toBeLessThan(300); // under $0.0003 a turn
  });

  it('is the tutor engine whenever the AI binding exists, unless TUTOR_ENGINE is claude', async () => {
    const { ai, calls } = fakeAi({ response: '{"reply":"وليش؟","off_topic":false}' });
    expect(tutorOnWorkersAi({ AI: ai } as any)).toBe(true);
    expect(tutorOnWorkersAi({ AI: ai, TUTOR_ENGINE: 'claude' } as any)).toBe(false);
    expect(tutorOnWorkersAi({ AI: ai, AI_MODE: 'mock' } as any)).toBe(false);
    await pickAiClient({ AI: ai } as any).tutor({ questionMd: question, steps, history: [], message: 'x', policy: locked });
    expect(calls[0]!.model).toBe(TUTOR_MODEL);
  });

  it('has a guarded line of its own that gives nothing away', () => {
    expect(givenAwayStep(GUARDED_REPLY, steps, [question])).toBeNull();
    expect(endsWithQuestion(GUARDED_REPLY)).toBe(true);
  });
});
