import { useState, type ReactNode } from 'react';
import { api, ApiErr } from '../lib/api';
import { ScorePicker } from './Mock';
import { ROUND_AR, type QuestionDetail, type StepMistake } from '@wizary/shared';
import { useApi } from '../lib/api';
import { errorText } from '../lib/errors';
import { Link } from '../lib/router';
import { S } from '../lib/strings';
import { MathText } from '../components/Math';
import { Icon } from '../components/Icon';
import { AppBar, Count, ErrorState, Marks, Num, SampleBadge } from '../components/ui';
import { SimilarQuestions } from '../components/Similar';
import { useModuleOn } from '../lib/modules';
import { TutorChat } from '../modules/tutor';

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

/** Stored notes: the common errors on one step and why each loses the step's marks. */
export function WhyLoses({ mistakes }: { mistakes: StepMistake[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <button
        className="btn btn-ghost"
        style={{ justifySelf: 'start', minBlockSize: 44, paddingInline: 0, gap: 'var(--space-1)', fontSize: 'var(--text-14)' }}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name="alert" size={16} /> {S.whyLoses}
      </button>
      {open && (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-2)' }}>
          {mistakes.map((m, i) => (
            <li key={i} className="tint" style={{ display: 'grid', gap: 'var(--space-1)' }}>
              <span className="type-label" style={{ color: 'var(--error)' }}><MathText src={m.mistakeMd} /></span>
              <MathText src={m.whyMd} className="type-body" />
            </li>
          ))}
        </ul>
      )}
    </div>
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
          <div style={{ flex: 1, minInlineSize: 0, display: 'grid', gap: 'var(--space-2)' }}>
            <MathText src={s.textMd} className="type-body" />
            {s.mistakes && s.mistakes.length > 0 && <WhyLoses mistakes={s.mistakes} />}
          </div>
          <span className="type-meta" style={{ flex: 'none', paddingBlockStart: 2 }}>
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

/**
 * Self-marking after reading the worked solution. Full marks save at once. Lost marks ask (optionally) which
 * steps were lost, so the notebook can bring exactly those back, then offer a similar question to practise.
 */
function SelfCheck({ q }: { q: QuestionDetail }) {
  const similarOn = useModuleOn('similar');
  const [v, setV] = useState<number | undefined>();
  const [lost, setLost] = useState<number[]>([]);
  const [saved, setSaved] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async (score: number, lostSteps: number[]) => {
    setBusy(true);
    await api('/api/attempts', { body: { questionId: q.id, score, source: 'self', ...(lostSteps.length ? { lostSteps } : {}) } }).catch(() => undefined);
    setBusy(false);
    setSaved(score);
  };
  const toggle = (n: number) => setLost((l) => (l.includes(n) ? l.filter((x) => x !== n) : [...l, n].sort((a, b) => a - b)));
  const pending = v !== undefined && v < q.marks && saved === null;
  return (
    <div style={{ display: 'grid', gap: 'var(--space-3)', borderBlockStart: 'var(--stroke) solid var(--border-secondary)', paddingBlockStart: 'var(--space-3)' }}>
      <span className="type-label">{S.selfCheckTitle}</span>
      <ScorePicker max={q.marks} value={v} onChange={(n) => {
        setV(n);
        setSaved(null);
        setLost([]);
        if (n === q.marks) void save(n, []);
      }} />
      {pending && (
        <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <span className="type-label">بأي خطوة ضاعت الدرجة؟ (اختياري، حتى نرجّعها لك بالمراجعة)</span>
          <div className="chips" role="group" aria-label="الخطوات التي خسرت فيها">
            {q.steps.filter((st) => st.marks > 0).map((st) => (
              <button key={st.order} className="chip" aria-pressed={lost.includes(st.order)} onClick={() => toggle(st.order)} style={{ minInlineSize: 44 }}>
                {S.step} <span className="num">{st.order}</span>
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-block" disabled={busy} onClick={() => void save(v, lost)}>سجّل درجتي</button>
        </div>
      )}
      {saved !== null && (
        <span className="type-meta" role="status">
          {S.selfCheckSaved}{saved < q.marks && <> أضفناه إلى «أخطائي»، ويرجع لك بعد <Num>3</Num> أيام.</>}
        </span>
      )}
      {similarOn && saved !== null && saved < q.marks && (
        <section style={{ display: 'grid', gap: 'var(--space-2)' }} aria-label="سؤال مشابه">
          <h3 className="type-section" style={{ margin: 0 }}>تمرّن الآن على سؤال مشابه</h3>
          <SimilarQuestions questionId={q.id} limit={2} />
        </section>
      )}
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
      {q.state === 'ready' && <QuestionBody key={q.data.question.id} q={q.data.question} />}
    </>
  );
}

function QuestionBody({ q: initial }: { q: QuestionDetail }) {
  const markOn = useModuleOn('self_check');
  const tutorOn = useModuleOn('tutor');
  const [q, setQ] = useState(initial);
  const help = q.help;
  const unlocked = help ? help.solutionUnlocked : q.steps.length > 0;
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
              <Num>{q.year}</Num> · {q.round ? ROUND_AR[q.round] : ''}
            </span>
          )}
        </div>

        <article className="card">
          <MathText src={q.textMd} className="type-body" />
        </article>

        {q.sourceKind === 'sample' && <p className="type-meta" style={{ margin: 0 }}>{S.sampleNote}</p>}

        {help && help.rungTotal > 0 && <HintLadder q={q} onChange={setQ} />}

        {tutorOn && help && <TutorChat q={q} />}

        {unlocked ? (
          <Disclosure title={S.solution} icon="check" defaultOpen={help?.unlockedBy === 'ladder'}>
            <Steps q={q} />
            <SelfCheck q={q} />
          </Disclosure>
        ) : (
          <LockedSolution q={q} onChange={setQ} />
        )}
      </div>
      {markOn && <div className="sticky-cta">
        <Link to={`/q/${q.id}/mark`} className="btn btn-primary btn-block">
          <Icon name="check" /> {S.markMine}
        </Link>
      </div>}
    </>
  );
}

/** Three stored hints, opened one at a time. The server refuses a skipped rung, so the button only asks for the next. */
function HintLadder({ q, onChange }: { q: QuestionDetail; onChange: (q: QuestionDetail) => void }) {
  const help = q.help!;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiErr | null>(null);
  const seen = help.rungs.length;
  async function next() {
    setBusy(true);
    setErr(null);
    try {
      const r = await api<{ question: QuestionDetail }>(`/api/questions/${encodeURIComponent(q.id)}/hints`, { body: { rung: seen + 1 } });
      onChange(r.question);
    } catch (e) {
      setErr(e instanceof ApiErr ? e : new ApiErr(0, 'network'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }} aria-labelledby="hints-title">
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <span style={{ color: 'var(--accent)' }}><Icon name="bulb" /></span>
        <h2 id="hints-title" className="type-section" style={{ margin: 0, flex: 1 }}>{S.hints}</h2>
        <span className="type-meta"><Num>{seen}</Num> / <Num>{help.rungTotal}</Num></span>
      </div>
      {seen === 0 && <p className="type-meta" style={{ margin: 0 }}>{S.hintsIntro}</p>}
      {help.rungs.length > 0 && (
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-2)' }} aria-live="polite">
          {help.rungs.map((r) => (
            <li key={r.rung} className="tint" style={{ display: 'grid', gap: 'var(--space-1)' }}>
              <span className="type-label" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                <Num>{r.rung}</Num>. {S.hintKinds[r.kind]}
              </span>
              <MathText src={r.textMd} className="type-body" />
            </li>
          ))}
        </ol>
      )}
      {seen < help.rungTotal ? (
        <button className="btn btn-secondary btn-block" disabled={busy} onClick={next}>
          {seen === 0 ? S.hintNext : S.hintMore}
        </button>
      ) : (
        <p className="type-meta" style={{ margin: 0 }} role="status">{S.hintsDone}</p>
      )}
      {err && <p className="field-error" role="alert" style={{ margin: 0 }}>{errorText(err)}</p>}
    </section>
  );
}

/** The worked solution before an attempt: say why it is locked and how to open it. */
function LockedSolution({ q, onChange }: { q: QuestionDetail; onChange: (q: QuestionDetail) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiErr | null>(null);
  async function unlock() {
    setBusy(true);
    setErr(null);
    try {
      const r = await api<{ question: QuestionDetail }>(`/api/questions/${encodeURIComponent(q.id)}/attempted`, { method: 'POST' });
      onChange(r.question);
    } catch (e) {
      setErr(e instanceof ApiErr ? e : new ApiErr(0, 'network'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }} aria-labelledby="locked-title">
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <span style={{ color: 'var(--icon-secondary)' }}><Icon name="key" /></span>
        <h2 id="locked-title" className="type-section" style={{ margin: 0, flex: 1 }}>{S.solutionLocked}</h2>
        {q.stepCount ? <span className="type-meta"><Count n={q.stepCount} one="خطوة واحدة" two="خطوتان" few="خطوات" many="خطوة" /></span> : null}
      </div>
      <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}>{S.solutionLockedBody}</p>
      <button className="btn btn-secondary btn-block" disabled={busy} onClick={unlock}>{S.solutionUnlock}</button>
      {err && <p className="field-error" role="alert" style={{ margin: 0 }}>{errorText(err)}</p>}
    </section>
  );
}
