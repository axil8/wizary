// Guiding questions (Z28), module `guided`: after a wrong step in the free self-check, one short question
// leads the student back to the idea before the worked step is shown (the Socratic rule: ask, don't tell).
// Stored and checked here on the phone: no AI. "Show me the step" is always one tap away.
import { useState } from 'react';
import type { StepProbe } from '@wizary/shared';
import { useApi, type Query } from '../../lib/api';
import { MathText } from '../../components/Math';
import { Icon } from '../../components/Icon';

/** The guiding questions of one question; null path (module off) asks nothing. */
export function useProbes(questionId: string, on: boolean): Query<{ probes: StepProbe[] }> {
  return useApi<{ probes: StepProbe[] }>(on ? `/api/probes/${encodeURIComponent(questionId)}` : null);
}

/** The questions for the step where marking stopped. While they are asked, the caller hides every worked step. */
export function GuidedStep({ list, again, onShow }: { list: StepProbe[]; again: () => void; onShow: () => void }) {
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [phase, setPhase] = useState<'ask' | 'right'>('ask');
  const p = list[Math.min(i, list.length - 1)]!;

  function pick(n: number) {
    if (n === p.correct) return setPhase('right');
    // A narrower question if there is one; otherwise the same question with that option gone.
    if (i + 1 < list.length) {
      setI(i + 1);
      setWrong([]);
    } else setWrong((w) => [...w, n]);
  }

  return (
    <div className="tint" style={{ display: 'grid', gap: 'var(--space-2)' }} aria-live="polite">
      <span className="type-label">قبل ما نريك الخطوة، سؤال يقرّبك:</span>
      {i > 0 && phase === 'ask' && <span className="type-meta">مو بالضبط. خلّينا نصغّرها:</span>}
      <MathText src={p.askMd} className="type-body" />
      {phase === 'ask' && (
        <div style={{ display: 'grid', gap: 'var(--space-2)' }} role="group" aria-label="الخيارات">
          {p.options.map((o, n) => (
            <button
              key={`${i}-${n}`}
              className="btn btn-secondary"
              style={{ justifyContent: 'flex-start', textAlign: 'start', minBlockSize: 48 }}
              disabled={wrong.includes(n)}
              aria-label={wrong.includes(n) ? 'خيار غير صحيح' : undefined}
              onClick={() => pick(n)}
            >
              <MathText src={o} />
            </button>
          ))}
          {wrong.length > 0 && <span className="type-meta">مو بالضبط. فكّر بها مرة ثانية.</span>}
        </div>
      )}
      {phase === 'right' && (
        <>
          <p className="type-body" style={{ margin: 0, display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-start' }}>
            <span style={{ color: 'var(--success)', display: 'grid', flex: 'none' }}><Icon name="check" size={18} /></span>
            <MathText src={p.afterMd} />
          </p>
          <button className="btn btn-primary" onClick={again}><Icon name="refresh" /> ارجع جرّب الخطوة</button>
        </>
      )}
      <button className="btn btn-ghost" style={{ fontWeight: 400 }} onClick={onShow}>أرني الخطوة الصحيحة</button>
    </div>
  );
}
