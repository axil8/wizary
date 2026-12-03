import { useMemo } from 'react';
import { toSegments } from '../lib/math';

/** Arabic text with $...$ maths. Each formula is an LTR isolate so it reads left-to-right inside RTL. */
export function MathText({ src, className }: { src: string; className?: string }) {
  const segs = useMemo(() => toSegments(src), [src]);
  return (
    <span className={className}>
      {segs.map((s, i) =>
        s.kind === 'text' ? (
          <span key={i}>{s.text}</span>
        ) : (
          <span key={i} dir="ltr" className={s.display ? 'math math-block' : 'math'} dangerouslySetInnerHTML={{ __html: s.html }} />
        ),
      )}
    </span>
  );
}
