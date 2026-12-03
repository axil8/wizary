import { describe, expect, it } from 'vitest';
import { splitMath, toSegments } from '../src/lib/math';

describe('math in RTL text', () => {
  it('splits inline and display maths from Arabic text', () => {
    const parts = splitMath('حل المعادلة $x^2-5x+6=0$ في ح: $$x=\\frac{5\\pm1}{2}$$ انتهى');
    expect(parts.map((p) => p.kind)).toEqual(['text', 'math', 'text', 'math', 'text']);
    expect(parts[1]).toMatchObject({ value: 'x^2-5x+6=0', display: false });
    expect(parts[3]).toMatchObject({ display: true });
  });

  it('renders with English digits only', () => {
    const segs = toSegments('اوجد $\\sqrt{144}+12$');
    const html = segs.filter((s) => s.kind === 'math').map((s) => (s as { html: string }).html).join('');
    expect(html).toContain('katex');
    expect(/[\u0660-\u0669\u06F0-\u06F9]/.test(html)).toBe(false);
  });

  it('does not throw on bad TeX', () => {
    expect(() => toSegments('$\\frac{1$')).not.toThrow();
  });
});
