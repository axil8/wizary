// Deterministic mock. The same image bytes always give the same marks, so tests can assert exact results.
// Rule: step i loses its marks when byte i of the image's SHA-256 is divisible by 3.
// A single-byte image (0xFF) is treated as "unreadable" so the UI path can be tested.
import type { AiClient, MarkInput, TutorInput } from './client';

export class MockAiClient implements AiClient {
  readonly engine = 'mock';

  async mark(input: MarkInput) {
    const usage = { engine: this.engine, inputTokens: 0, outputTokens: 0, costMicroUsd: 0 };
    if (input.image.bytes.length === 1 && input.image.bytes[0] === 0xff) {
      return { result: { unreadable: true, steps: [], summary: 'الصورة غير واضحة.' }, usage };
    }
    const h = input.image.sha256;
    const steps = input.steps.map((s, i) => {
      const byte = parseInt(h.slice((i * 2) % 64, (i * 2) % 64 + 2), 16);
      const lost = byte % 3 === 0 && s.marks > 0;
      return {
        order: s.order,
        awarded: lost ? 0 : s.marks,
        reason: lost ? 'هذه الخطوة غير موجودة أو فيها خطأ في الحساب.' : 'الخطوة صحيحة.',
        fix: lost ? `الخطوة الصحيحة: ${s.textMd}` : null,
      };
    });
    const lostAny = steps.some((s) => s.awarded === 0);
    return {
      result: {
        unreadable: false,
        steps,
        summary: lostAny ? 'حلّك قريب. راجع الخطوات المؤشرة.' : 'حل كامل. أحسنت.',
      },
      usage,
    };
  }

  async tutor(input: TutorInput) {
    const usage = { engine: this.engine, inputTokens: 0, outputTokens: 0, costMicroUsd: 0 };
    const offTopic = /(نكتة|اغنية|أغنية|فلم|game|joke)/i.test(input.message);
    if (offTopic) return { text: 'أقدر أساعدك بهذا السؤال فقط. شنو الخطوة اللي ما واضحة؟', offTopic: true, usage };
    const first = input.steps[0];
    return {
      text: first ? `نبدأ من الخطوة الأولى: ${first.textMd} — لأننا نحتاجها حتى نكمل الحل.` : 'راجع نص السؤال أولاً.',
      offTopic: false,
      usage,
    };
  }
}
