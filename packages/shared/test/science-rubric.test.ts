// The physics and chemistry practice sets (content/pipeline/g12-physics, g12-chemistry): every stored final
// answer can be checked by the free self-check, the solver's own rounded answer matches, and 10% off does not.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { checkAnswer, parseStepKey } from '../src';

const root = fileURLToPath(new URL('../../../content/pipeline/', import.meta.url));

/** What a student types for a stored final answer: the number alone, or the coefficients of an equation. */
function typed(answer: { kind: string; value?: string; values?: string[] }, key: { kind: string; items?: { values: number[][] }[] }): string {
  if (answer.kind === 'chem_equation') return key.items!.map((i) => i.values[0]![0]).join(', ');
  if (answer.values) return answer.values.join(', ');
  return String(answer.value)
    .replace(/\*?\(?[A-Za-z/]+\)?$/, '') // "48*uC", "(48)*(uC)"
    .replace(/[()]/g, '')
    .replace(/\*\*/g, '^')
    .replace(/\*10\^/g, '×10^')
    .replace(/e([+-]?\d+)$/i, '×10^$1');
}

for (const set of ['g12-physics', 'g12-chemistry']) {
  const rubric = JSON.parse(readFileSync(`${root}${set}/rubric.json`, 'utf8'));
  const items = rubric.items.filter((i: { final: { check: { kind: string } } }) => i.final.check.kind !== 'none');
  describe(`${set}: final answers in the free self-check`, () => {
    it('almost every final answer is checkable', () => {
      expect(items.length).toBeGreaterThanOrEqual(rubric.items.length - 2);
    });
    it.each(items.map((i: { question_id: string }) => [i.question_id, i]))('%s', (_id, item: any) => {
      const key = parseStepKey(JSON.stringify(item.final.check));
      expect(key).not.toBeNull();
      const t = typed(item.final.answer, item.final.check);
      expect(checkAnswer(t, key!)).toBe('match');
      if (item.final.answer.kind === 'quantity') {
        const n = Number(t.replace(/×10\^/, 'e'));
        if (Number.isFinite(n) && n !== 0) expect(checkAnswer(String(n * 1.1), key!)).not.toBe('match');
      }
    });
  });
}
