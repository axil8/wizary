// Splits Arabic text with $...$ (inline) and $$...$$ (display) LaTeX into segments,
// renders the maths with KaTeX, and leaves the Arabic as text. KaTeX output is LTR and uses
// Latin digits; the caller wraps each formula in an LTR isolate so it reads correctly inside RTL.
import katex from 'katex';

export type Segment = { kind: 'text'; text: string } | { kind: 'math'; html: string; display: boolean; tex: string };

export function splitMath(src: string): { kind: 'text' | 'math'; value: string; display: boolean }[] {
  const out: { kind: 'text' | 'math'; value: string; display: boolean }[] = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let last = 0;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    if (m.index > last) out.push({ kind: 'text', value: src.slice(last, m.index), display: false });
    out.push({ kind: 'math', value: (m[1] ?? m[2] ?? '').trim(), display: m[1] !== undefined });
    last = m.index + m[0].length;
  }
  if (last < src.length) out.push({ kind: 'text', value: src.slice(last), display: false });
  return out;
}

const cache = new Map<string, string>();

export function renderTex(tex: string, display: boolean): string {
  const key = `${display ? 'D' : 'I'}${tex}`;
  let html = cache.get(key);
  if (html === undefined) {
    html = katex.renderToString(tex, { displayMode: display, throwOnError: false, output: 'html', strict: 'ignore' });
    cache.set(key, html);
  }
  return html;
}

export function toSegments(src: string): Segment[] {
  return splitMath(src).map((p) =>
    p.kind === 'text' ? { kind: 'text', text: p.value } : { kind: 'math', html: renderTex(p.value, p.display), display: p.display, tex: p.value },
  );
}
