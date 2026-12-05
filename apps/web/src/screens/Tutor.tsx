import type { QuestionDetail } from '@wizary/shared';
import { useApi } from '../lib/api';
import { S } from '../lib/strings';
import { MathText } from '../components/Math';
import { Icon } from '../components/Icon';
import { ErrorState } from '../components/ui';

/**
 * "Why?": the stored notes on where marks are lost in this question, step by step. No model call.
 * (The live AI tutor chat is switched off: the API answers it only when TUTOR_LIVE is "1", and nothing here calls it.)
 */
export function TutorSheet({ q, onClose }: { q: QuestionDetail; onClose: () => void }) {
  const d = useApi<{ question: QuestionDetail }>(`/api/questions/${encodeURIComponent(q.id)}`);
  const steps = d.state === 'ready' ? d.data.question.steps.filter((s) => s.mistakes && s.mistakes.length > 0) : [];
  return (
    <>
      <div className="sheet-scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="why-title">
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <h2 id="why-title" className="type-title" style={{ margin: 0, flex: 1 }}>{S.whyLoses}</h2>
            <button className="icon-btn" onClick={onClose} aria-label="إغلاق"><Icon name="x" /></button>
          </div>
          {d.state === 'loading' && <div className="skeleton" style={{ blockSize: 96, borderRadius: 'var(--radius-md)' }} />}
          {d.state === 'error' && <ErrorState error={d.error} onRetry={d.reload} />}
          {d.state === 'ready' && steps.length === 0 && <p className="type-meta" style={{ margin: 0 }}>{S.noHints}</p>}
          {steps.map((s) => (
            <section key={s.order} style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <span className="type-label">{S.step} <span className="num">{s.order}</span>: <MathText src={s.textMd} /></span>
              {s.mistakes!.map((m, i) => (
                <div key={i} className="tint" style={{ display: 'grid', gap: 'var(--space-1)' }}>
                  <span className="type-label" style={{ color: 'var(--error)' }}><MathText src={m.mistakeMd} /></span>
                  <MathText src={m.whyMd} className="type-body" />
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
