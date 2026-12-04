import { useEffect, useState } from 'react';
import type { QuestionDetail, QuestionSummary } from '@wizary/shared';
import { api, useApi } from '../lib/api';
import { Link } from '../lib/router';
import { MathText } from '../components/Math';
import { Icon } from '../components/Icon';
import { AppBar, ErrorState, Marks, Num, SampleBadge, SkeletonRows } from '../components/ui';
import { Steps } from './Question';

interface Mock { questions: QuestionSummary[]; marks: number; minutes: number }
type Phase = 'intro' | 'running' | 'marking' | 'done';

const two = (n: number) => String(n).padStart(2, '0');
const mmss = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)}:${two(Math.floor((s % 3600) / 60))}:${two(s % 60)}` : `${two(Math.floor(s / 60))}:${two(s % 60)}`);

export function MockExam() {
  const m = useApi<Mock>('/api/mock');
  const [phase, setPhase] = useState<Phase>('intro');
  const [endsAt, setEndsAt] = useState(0);
  const [left, setLeft] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [total, setTotal] = useState<{ score: number; max: number } | null>(null);

  useEffect(() => {
    if (phase !== 'running') return;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) setPhase('marking');
    }, 500);
    return () => clearInterval(t);
  }, [phase, endsAt]);

  if (m.state === 'loading') return (<><AppBar title="امتحان تجريبي" back="/home" /><div className="screen-inner"><SkeletonRows rows={4} /></div></>);
  if (m.state === 'error') return (<><AppBar title="امتحان تجريبي" back="/home" /><div className="screen-inner"><ErrorState error={m.error} onRetry={m.reload} /></div></>);
  const { questions, marks, minutes } = m.data;
  const sample = questions.some((q) => q.sourceKind === 'sample');

  return (
    <>
      <AppBar
        title="امتحان تجريبي"
        back="/home"
        end={phase === 'running' ? <span className="num type-section" style={{ paddingInline: 'var(--space-3)', color: left < 300 ? 'var(--error)' : undefined }} role="timer" aria-label="الوقت المتبقي">{mmss(left)}</span> : undefined}
      />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)', paddingBlockEnd: 120 }}>
        {phase === 'intro' && (
          <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
            <h2 className="type-title" style={{ margin: 0 }}>قبل ما تبدأ</h2>
            <p className="type-body" style={{ margin: 0 }}>
              <Num>{questions.length}</Num> أسئلة · <Marks n={marks} /> · <Num>{minutes}</Num> دقيقة
            </p>
            <p className="type-label" style={{ margin: 0 }}>
              حل على ورقة كأنك في القاعة. لما يخلص الوقت أو تضغط «أنهيت»، نعرض الحل وتعطي نفسك درجة كل سؤال بصدق.
            </p>
            {sample && <p className="type-meta" style={{ margin: 0 }}><SampleBadge /> الأسئلة نماذج تجريبية وليست ورقة وزارية حقيقية.</p>}
            <button className="btn btn-primary btn-block" onClick={() => { setEndsAt(Date.now() + minutes * 60_000); setLeft(minutes * 60); setPhase('running'); }}>
              <Icon name="clock" /> ابدأ الوقت
            </button>
          </section>
        )}

        {phase === 'running' && (
          <>
            <div className="progress" aria-hidden><i style={{ inlineSize: `${(left / (minutes * 60)) * 100}%` }} /></div>
            {questions.map((q, i) => (
              <article key={q.id} className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
                <span className="type-label">س<Num>{i + 1}</Num> · <Marks n={q.marks} /></span>
                <MathText src={q.textMd} className="type-body" />
              </article>
            ))}
            <div className="sticky-cta"><button className="btn btn-primary btn-block" onClick={() => setPhase('marking')}>أنهيت</button></div>
          </>
        )}

        {phase === 'marking' && (
          <>
            <p className="type-body" style={{ margin: 0 }}>قارن حلّك بالحل، وأعطِ نفسك درجة كل سؤال.</p>
            {questions.map((q, i) => (
              <SelfMark key={q.id} q={q} n={i + 1} value={scores[q.id]} onChange={(v) => setScores((s) => ({ ...s, [q.id]: v }))} />
            ))}
            <div className="sticky-cta">
              <button
                className="btn btn-primary btn-block"
                disabled={questions.some((q) => scores[q.id] === undefined)}
                onClick={async () => {
                  const r = await api<{ score: number; max: number }>('/api/mock/submit', { body: { answers: questions.map((q) => ({ questionId: q.id, score: scores[q.id] ?? 0 })) } });
                  setTotal(r);
                  setPhase('done');
                }}
              >
                احسب المجموع
              </button>
            </div>
          </>
        )}

        {phase === 'done' && total && (
          <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
            <span className="type-label">مجموعك</span>
            <div className="tally num">{total.score}<small>/ {total.max}</small></div>
            <p className="type-body" style={{ margin: 0 }}>الأسئلة اللي خسرت فيها درجات انحفظت في «أخطائي» للمراجعة.</p>
            <Link to="/mistakes" className="btn btn-primary btn-block">افتح أخطائي</Link>
            <Link to="/home" className="btn btn-ghost btn-block">الرئيسية</Link>
          </section>
        )}
      </div>
    </>
  );
}

function SelfMark({ q, n, value, onChange }: { q: QuestionSummary; n: number; value: number | undefined; onChange: (v: number) => void }) {
  const d = useApi<{ question: QuestionDetail }>(`/api/questions/${q.id}`);
  return (
    <article className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
      <span className="type-label">س<Num>{n}</Num> · <Marks n={q.marks} /></span>
      <MathText src={q.textMd} className="type-body" />
      {d.state === 'ready' ? <Steps q={d.data.question} /> : <div className="skeleton" style={{ blockSize: 80 }} />}
      <ScorePicker max={q.marks} value={value} onChange={onChange} />
    </article>
  );
}

export function ScorePicker({ max, value, onChange }: { max: number; value: number | undefined; onChange: (v: number) => void }) {
  return (
    <div className="chips" role="radiogroup" aria-label="درجتك">
      {Array.from({ length: max + 1 }, (_, i) => (
        <button key={i} className="chip num" role="radio" aria-checked={value === i} aria-pressed={value === i} onClick={() => onChange(i)} style={{ minInlineSize: 44, justifyContent: 'center' }}>
          {i}
        </button>
      ))}
    </div>
  );
}
