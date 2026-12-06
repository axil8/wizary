// Pieces of the weekly paper screen: answering one question while the time runs, ticking its prose steps
// once the time is over, and its marks afterwards.
import type { RefObject } from 'react';
import { isReadable, type CheckResult, type PackQuestion } from '@wizary/shared';
import { Link } from '../../lib/router';
import { MathText } from '../../components/Math';
import { Icon } from '../../components/Icon';
import { Marks, Num, SampleBadge } from '../../components/ui';

export interface QAnswer {
  steps: Record<number, { value?: string; ticked?: boolean }>;
  choice?: number;
}

const PROMPT = {
  value: 'ناتج الخطوة',
  equation: 'المعادلة التي وصلت إليها في الخطوة',
  set: 'الحلول في الخطوة',
  tuple: 'الناتج بالترتيب في الخطوة',
  interval: 'الفترة أو المتباينة في الخطوة',
} as const;

const expectOf = (k: NonNullable<PackQuestion['steps'][number]['key']>): keyof typeof PROMPT => (k.kind === 'expr' || k.kind === 'none' ? 'value' : k.kind);

export const hasTicks = (q: PackQuestion) => q.mode === 'short' || (q.mode === 'steps' && q.steps.some((s) => !s.key));

/** While the time runs: typed step results and the picked option. Nothing here shows a stored answer. */
export function AnswerCard({
  q, n, a, active, fieldRef, onFocus, onValue, onChoice,
}: {
  q: PackQuestion; n: number; a: QAnswer | undefined; active: string | null; fieldRef: RefObject<HTMLInputElement | null>;
  onFocus: (field: string, el: HTMLInputElement) => void; onValue: (order: number, v: string) => void; onChoice: (i: number) => void;
}) {
  const typed = q.mode === 'steps' ? q.steps.filter((s) => s.key) : [];
  return (
    <article className="card" style={{ display: 'grid', gap: 'var(--space-3)' }} aria-labelledby={`pq-${q.id}`}>
      <span id={`pq-${q.id}`} className="type-label" style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
        س<Num>{n}</Num> · <Marks n={q.marks} /> {q.sourceKind === 'sample' && <SampleBadge />}
      </span>
      <MathText src={q.textMd} className="type-body" />
      {q.mode === 'choice' && q.choice && (
        <div role="radiogroup" aria-labelledby={`pq-${q.id}`} style={{ display: 'grid', gap: 'var(--space-2)' }}>
          {q.choice.options.map((c, i) => (
            <button key={i} className="ck-choice" role="radio" aria-checked={a?.choice === i} aria-pressed={a?.choice === i} onClick={() => onChoice(i)}>
              <span className="badge badge-neutral num">{String.fromCharCode(65 + i)}</span>
              <MathText src={c} className="type-body" />
            </button>
          ))}
        </div>
      )}
      {typed.map((s) => {
        const field = `${q.id}#${s.order}`;
        const value = a?.steps[s.order]?.value ?? '';
        const readable = isReadable(value, s.key!);
        return (
          <div key={s.order} style={{ display: 'grid', gap: 'var(--space-1)' }}>
            <label className="type-meta" htmlFor={field}>{PROMPT[expectOf(s.key!)]} <Num>{s.order}</Num></label>
            <input
              id={field}
              ref={active === field ? fieldRef : undefined}
              className="mk-field"
              inputMode="none"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              dir="ltr"
              value={value}
              placeholder="اضغط هنا لتكتب"
              aria-invalid={!readable}
              onFocus={(e) => onFocus(field, e.currentTarget)}
              onChange={(e) => onValue(s.order, e.target.value)}
            />
            {!readable && <p className="type-meta" role="alert" style={{ margin: 0, color: 'var(--error)' }}>ما نقدر نقرأ هذا السطر. راجع الأقواس والرموز قبل ما يخلص الوقت.</p>}
          </div>
        );
      })}
      {hasTicks(q) && (
        <p className="type-meta" style={{ margin: 0 }}>
          {q.mode === 'short' ? 'اكتب جوابك على الورقة. بعد انتهاء الوقت تؤشّر النقاط اللي ذكرتها.' : 'خطوات الشرح تكتبها على الورقة، وتؤشّرها بعد انتهاء الوقت.'}
        </p>
      )}
    </article>
  );
}

/** After the time: the prose steps and key points to tick against the stored solution. */
export function TickCard({ q, n, a, onTick }: { q: PackQuestion; n: number; a: QAnswer | undefined; onTick: (order: number, t: boolean) => void }) {
  const items = q.mode === 'short' ? q.steps : q.steps.filter((s) => !s.key);
  return (
    <article className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
      <span className="type-label">س<Num>{n}</Num> · <Marks n={q.marks} /></span>
      <MathText src={q.textMd} className="type-body" />
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-2)' }}>
        {items.map((s) => (
          <li key={s.order}>
            <label className="ck-row">
              <input type="checkbox" checked={a?.steps[s.order]?.ticked ?? false} onChange={(e) => onTick(s.order, e.target.checked)} />
              <span style={{ display: 'grid', gap: 'var(--space-1)' }}>
                <span className="tint"><MathText src={q.mode === 'short' ? (s.acceptMd ?? s.textMd) : s.textMd} className="type-body" /></span>
                <span className="type-meta">
                  {q.mode === 'short' ? 'ذكرت هذه النقطة' : <>كتبت الخطوة <Num>{s.order}</Num> في حلّي</>} · <Marks n={s.marks} />
                </span>
              </span>
            </label>
          </li>
        ))}
      </ol>
    </article>
  );
}

const STATUS = { right: 'صحيحة', ticked: 'أشّرت عليها', wrong: 'غير صحيحة', unticked: 'لم تؤشّر عليها', 'not-reached': 'توقّف التصحيح قبلها' } as const;

/** One question's marks, step by step, with the right step shown where marks were lost. */
export function ResultCard({ q, n, r }: { q: PackQuestion; n: number; r: CheckResult }) {
  const full = r.score === r.max;
  return (
    <details className="card" open={!full}>
      <summary style={{ cursor: 'pointer', display: 'flex', gap: 'var(--space-2)', alignItems: 'center', minBlockSize: 44 }}>
        <span style={{ color: full ? 'var(--success)' : r.score > 0 ? 'var(--warning)' : 'var(--error)', display: 'grid' }}>
          <Icon name={full ? 'check' : 'x'} />
        </span>
        <span className="type-section" style={{ flex: 1 }}>س<Num>{n}</Num></span>
        <span className={`badge ${full ? 'badge-ok' : 'badge-bad'}`}><Num>{r.score}</Num> من <Num>{r.max}</Num></span>
      </summary>
      <div style={{ display: 'grid', gap: 'var(--space-3)', marginBlockStart: 'var(--space-3)' }}>
        <MathText src={q.textMd} className="type-body" />
        {r.choice && q.choice && (
          <p className="type-body" style={{ margin: 0 }}>
            {r.choice.picked < 0 ? 'ما اخترت جواباً.' : r.choice.picked === r.choice.correct ? 'اخترت الجواب الصحيح.' : 'الجواب الصحيح:'}
            {r.choice.picked !== r.choice.correct && <span className="tint" style={{ display: 'block', marginBlockStart: 'var(--space-1)' }}><MathText src={q.choice.options[r.choice.correct]!} className="type-body" /></span>}
          </p>
        )}
        {r.steps.length > 0 && (
          <ol className="divided" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {r.steps.map((s) => {
              const ok = s.awarded === s.max;
              return (
                <li key={s.order} style={{ display: 'grid', gap: 'var(--space-1)', paddingBlock: 'var(--space-2)' }}>
                  <span className="type-meta">
                    {r.mode === 'short' ? 'النقطة' : 'الخطوة'} <Num>{s.order}</Num> · {STATUS[s.status]} · <Num>{s.awarded}</Num> من <Num>{s.max}</Num>
                  </span>
                  {s.typed && <span className="type-meta">كتبت: <span dir="ltr" className="num" style={{ unicodeBidi: 'isolate' }}>{s.typed}</span></span>}
                  {!ok && <div className="tint"><MathText src={s.solutionMd} className="type-body" /></div>}
                </li>
              );
            })}
          </ol>
        )}
        <Link to={`/q/${q.id}`} className="btn btn-ghost btn-block">افتح السؤال والحل كاملاً</Link>
      </div>
    </details>
  );
}
