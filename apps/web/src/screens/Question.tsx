import { useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import { ScorePicker } from './Mock';
import type { QuestionDetail } from '@wizary/shared';
import { useApi } from '../lib/api';
import { Link } from '../lib/router';
import { S } from '../lib/strings';
import { MathText } from '../components/Math';
import { Icon } from '../components/Icon';
import { AppBar, ErrorState, Marks, Num, SampleBadge } from '../components/ui';

function Disclosure({ title, icon, children, defaultOpen = false }: { title: string; icon: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="card" style={{ padding: 0 }}>
      <button
        className="list-row"
        style={{ inlineSize: '100%', border: 0, borderRadius: 'var(--radius-lg)', font: 'inherit', cursor: 'pointer', alignItems: 'center', background: 'transparent' }}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span style={{ color: 'var(--accent)' }}><Icon name={icon} /></span>
        <span className="type-section" style={{ flex: 1, textAlign: 'start' }}>{title}</span>
        <span style={{ color: 'var(--icon-secondary)', transform: open ? 'rotate(90deg)' : 'rotate(-90deg)', transition: 'transform var(--dur-base) var(--ease)' }}>
          <Icon name="chevron" size={18} />
        </span>
      </button>
      {open && <div style={{ padding: '0 var(--space-4) var(--space-4)' }}>{children}</div>}
    </section>
  );
}

export function Steps({ q }: { q: QuestionDetail }) {
  return (
    <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid' }} className="divided">
      {q.steps.map((s) => (
        <li key={s.order} style={{ display: 'flex', gap: 'var(--space-3)', paddingBlock: 'var(--space-3)', alignItems: 'flex-start' }}>
          <span
            className="num"
            aria-label={`${S.step} ${s.order}`}
            style={{ flex: 'none', inlineSize: 28, blockSize: 28, borderRadius: 'var(--radius-full)', background: 'var(--accent-tint)', color: 'var(--accent)', display: 'grid', placeItems: 'center', fontSize: 'var(--text-13)', fontWeight: 600 }}
          >
            {s.order}
          </span>
          <MathText src={s.textMd} className="type-body" />
          <span className="type-meta" style={{ marginInlineStart: 'auto', flex: 'none', paddingBlockStart: 2 }}>
            <Marks n={s.marks} />
          </span>
        </li>
      ))}
      <li style={{ display: 'flex', justifyContent: 'space-between', paddingBlock: 'var(--space-3)' }}>
        <span className="type-section">{S.total}</span>
        <span className="type-section"><Marks n={q.marks} /></span>
      </li>
    </ol>
  );
}

function SelfCheck({ q }: { q: QuestionDetail }) {
  const [v, setV] = useState<number | undefined>();
  const [saved, setSaved] = useState(false);
  return (
    <div style={{ display: 'grid', gap: 'var(--space-2)', borderBlockStart: 'var(--stroke) solid var(--border-secondary)', paddingBlockStart: 'var(--space-3)' }}>
      <span className="type-label">{S.selfCheckTitle}</span>
      <ScorePicker max={q.marks} value={v} onChange={async (n) => {
        setV(n);
        setSaved(false);
        await api('/api/attempts', { body: { questionId: q.id, score: n, source: 'self' } }).catch(() => undefined);
        setSaved(true);
      }} />
      {saved && <span className="type-meta" role="status">{S.selfCheckSaved}{v !== undefined && v < q.marks ? ' أضفناه إلى «أخطائي» للمراجعة.' : ''}</span>}
    </div>
  );
}

export function QuestionSkeleton() {
  return (
    <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-3)' }} aria-busy="true">
      <div className="skeleton" style={{ blockSize: 14, inlineSize: '40%' }} />
      <div className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <div className="skeleton" style={{ blockSize: 18, inlineSize: '95%' }} />
        <div className="skeleton" style={{ blockSize: 18, inlineSize: '70%' }} />
      </div>
      <div className="skeleton" style={{ blockSize: 56, borderRadius: 'var(--radius-lg)' }} />
      <div className="skeleton" style={{ blockSize: 56, borderRadius: 'var(--radius-lg)' }} />
    </div>
  );
}

export function QuestionScreen({ id }: { id: string }) {
  const q = useApi<{ question: QuestionDetail }>(`/api/questions/${encodeURIComponent(id)}`);
  return (
    <>
      <AppBar title="السؤال" back="/bank" />
      {q.state === 'loading' && <QuestionSkeleton />}
      {q.state === 'error' && (
        <div className="screen-inner"><ErrorState error={q.error} onRetry={q.reload} /></div>
      )}
      {q.state === 'ready' && <QuestionBody q={q.data.question} />}
    </>
  );
}

function QuestionBody({ q }: { q: QuestionDetail }) {
  return (
    <>
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-3)', paddingBlockEnd: 120 }}>
        <div className="type-label" style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
          <Marks n={q.marks} />
          <span aria-hidden>·</span>
          <span>{S.difficulty[q.difficulty]}</span>
          {q.sourceKind === 'sample' && <SampleBadge />}
          {q.year && (
            <span className="badge badge-neutral">
              <Num>{q.year}</Num> · {q.round === 2 ? 'الدور الثاني' : 'الدور الأول'}
            </span>
          )}
        </div>

        <article className="card">
          <MathText src={q.textMd} className="type-body" />
        </article>

        {q.sourceKind === 'sample' && <p className="type-meta" style={{ margin: 0 }}>{S.sampleNote}</p>}

        {q.hintMd && (
          <Disclosure title={S.hint} icon="bulb">
            <div className="tint"><MathText src={q.hintMd} className="type-body" /></div>
          </Disclosure>
        )}

        <Disclosure title={S.solution} icon="check">
          <Steps q={q} />
          <SelfCheck q={q} />
        </Disclosure>
      </div>
      <div className="sticky-cta">
        <Link to={`/q/${q.id}/mark`} className="btn btn-primary btn-block">
          <Icon name="camera" /> {S.markMine}
        </Link>
      </div>
    </>
  );
}
