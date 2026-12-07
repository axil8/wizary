// ورقة الأسبوع (Z13): a full timed paper from the bank, the same for everyone this week, marked question by
// question by the free self-check. It runs from the subject saved on the phone, so it works in airplane mode;
// the marks are sent when the connection is back. Progress survives closing the app.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { markSelfCheck, markableOf, paperFromPack, paperWeek, weekSpan, type CheckResult, type ExamSubject, type OfflinePack, type PaperSubmitResult } from '@wizary/shared';
import { api, ApiErr, useApi } from '../../lib/api';
import { mySubjects, readChoice } from '../../lib/study';
import { Link } from '../../lib/router';
import { Icon } from '../../components/Icon';
import { MathKeypad } from '../../components/MathKeypad';
import { AppBar, EmptyState, Marks, Num, Questions, SampleBadge, SkeletonRows } from '../../components/ui';
import { enqueue, savePack } from './store';
import { AnswerCard, ResultCard, TickCard, hasTicks, type QAnswer } from './PaperParts';

type Phase = 'intro' | 'running' | 'ticking' | 'done';
interface Saved {
  phase: Phase;
  endsAt: number;
  finishedAt: number;
  answers: Record<string, QAnswer>;
  sent: boolean;
}

const two = (n: number) => String(n).padStart(2, '0');
const clock = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)}:${two(Math.floor((s % 3600) / 60))}:${two(s % 60)}` : `${two(Math.floor(s / 60))}:${two(s % 60)}`);
const day = (ms: number) => new Date(ms).toLocaleDateString('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long', timeZone: 'Asia/Baghdad' });
const fresh = (): Saved => ({ phase: 'intro', endsAt: 0, finishedAt: 0, answers: {}, sent: false });

function load(key: string): Saved {
  try {
    return { ...fresh(), ...(JSON.parse(localStorage.getItem(key) ?? 'null') ?? {}) };
  } catch {
    return fresh();
  }
}

export function WeeklyPaper({ search }: { search: string }) {
  const exams = useApi<{ exams: (ExamSubject & { questionCount: number })[] }>('/api/exams');
  const offered = mySubjects((exams.data?.exams ?? []).filter((e) => e.live && e.questionCount > 0));
  const want = new URLSearchParams(search).get('exam');
  const exam = offered.find((e) => e.id === want)?.id ?? readChoice()?.subjects.find((id) => offered.some((e) => e.id === id)) ?? offered[0]?.id ?? null;
  const [pack, setPack] = useState<{ exam: string; pack: OfflinePack } | { exam: string; error: true } | null>(null);

  useEffect(() => {
    if (!exam) return;
    let alive = true;
    // Saving the subject is what makes the paper work in airplane mode; online it also refreshes the bank.
    savePack(exam).then((p) => alive && setPack({ exam, pack: p }), () => alive && setPack({ exam, error: true }));
    return () => void (alive = false);
  }, [exam]);

  const bar = <AppBar title="ورقة الأسبوع" back="/home" />;
  if (exams.state === 'loading' || (exam && pack?.exam !== exam)) return (<>{bar}<div className="screen-inner"><SkeletonRows rows={4} /></div></>);
  if (!exam || !pack || 'error' in pack) {
    return (
      <>
        {bar}
        <div className="screen-inner">
          <EmptyState icon="clock" title={exam ? 'ما قدرنا نجهّز الورقة' : 'ما في أسئلة بعد'} body={exam ? 'تحتاج اتصالاً مرة واحدة لتنزيل المادة على جهازك. بعدها تشتغل بدون نت.' : 'لما تتوفر أسئلة لمادتك تظهر هنا ورقة كل أسبوع.'} />
        </div>
      </>
    );
  }
  const picker = offered.length > 1 && (
    <div className="chips" role="tablist" aria-label="المادة">
      {offered.map((e) => (
        <Link key={e.id} to={`/paper?exam=${e.id}`} className="chip" role="tab" aria-selected={e.id === exam}>{e.nameAr}</Link>
      ))}
    </div>
  );
  return <PaperRun key={exam} pack={pack.pack} picker={picker} />;
}

function PaperRun({ pack, picker }: { pack: OfflinePack; picker: ReactNode }) {
  const week = paperWeek(Date.now());
  const paper = useMemo(() => paperFromPack(pack, week), [pack, week]);
  const byId = useMemo(() => new Map(pack.questions.map((q) => [q.id, q])), [pack]);
  const qs = paper.questionIds.map((id) => byId.get(id)!).filter(Boolean);
  const key = `wz.paper.${pack.exam.id}.${week}`;
  const [s, setS] = useState<Saved>(() => load(key));
  const [left, setLeft] = useState(0);
  const [active, setActive] = useState<string | null>(null);
  const [sync, setSync] = useState<'idle' | 'sending' | 'queued' | 'sent'>(s.sent ? 'sent' : 'idle');
  const fieldRef = useRef<HTMLInputElement | null>(null);

  const update = (f: (x: Saved) => Saved) =>
    setS((x) => {
      const next = f(x);
      try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* the paper still runs, it just won't survive a reload */ }
      return next;
    });
  const finish = () => update((x) => ({ ...x, phase: qs.some(hasTicks) ? 'ticking' : 'done', finishedAt: x.finishedAt || Math.min(Date.now(), x.endsAt) }));

  useEffect(() => {
    if (s.phase !== 'running') return;
    const tick = () => {
      const sec = Math.max(0, Math.round((s.endsAt - Date.now()) / 1000));
      setLeft(sec);
      if (sec === 0) { setActive(null); finish(); }
    };
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [s.phase, s.endsAt]);

  const results: CheckResult[] = useMemo(() => {
    if (s.phase !== 'done') return [];
    return qs.map((q) => {
      const a = s.answers[q.id];
      const out = markSelfCheck(markableOf(q), {
        answers: Object.entries(a?.steps ?? {}).map(([order, v]) => ({ order: Number(order), ...v })),
        choice: a?.choice,
      }, { unreadableAsWrong: true });
      return out.ok ? out.result : { questionId: q.id, score: 0, max: q.marks, mode: q.mode, stoppedAt: null, steps: [], choice: null };
    });
  }, [s.phase]);

  // Hand the paper in once; without a connection it waits in the outbox and goes when the phone is back online.
  useEffect(() => {
    if (s.phase !== 'done' || s.sent) return;
    const body = {
      examSubjectId: pack.exam.id, week, finishedAt: s.finishedAt,
      questions: qs.map((q) => ({
        questionId: q.id,
        answers: Object.entries(s.answers[q.id]?.steps ?? {}).map(([order, v]) => ({ order: Number(order), ...v })),
        ...(s.answers[q.id]?.choice !== undefined ? { choice: s.answers[q.id]!.choice } : {}),
      })),
    };
    setSync('sending');
    api<PaperSubmitResult>('/api/paper/submit', { body })
      .then(() => setSync('sent'))
      .catch((e: ApiErr) => {
        if (e.status === 0) { enqueue('/api/paper/submit', body); setSync('queued'); } else setSync('sent');
      })
      .finally(() => update((x) => ({ ...x, sent: true })));
  }, [s.phase]);

  const setAnswer = (qid: string, f: (a: QAnswer) => QAnswer) =>
    update((x) => ({ ...x, answers: { ...x.answers, [qid]: f(x.answers[qid] ?? { steps: {} }) } }));
  const span = weekSpan(week);
  const sample = qs.some((q) => q.sourceKind === 'sample');
  const score = results.reduce((a, r) => a + r.score, 0);
  const activeQ = active ? active.split('#') : null;

  return (
    <>
      <AppBar
        title="ورقة الأسبوع"
        back="/home"
        end={s.phase === 'running' ? <span className="num type-section" style={{ paddingInline: 'var(--space-3)', color: left < 300 ? 'var(--error)' : undefined }} role="timer" aria-label="الوقت المتبقي">{clock(left)}</span> : undefined}
      />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)', paddingBlockEnd: active ? 320 : 120 }}>
        {s.phase === 'intro' && picker}
        {s.phase === 'intro' && (
          <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
            <span className="type-label">{pack.exam.nameAr} · من {day(span.start)} إلى {day(span.end - 1)}</span>
            <h2 className="type-title" style={{ margin: 0 }}>ورقة كاملة بوقت محدد</h2>
            <p className="type-body" style={{ margin: 0 }}>
              <Questions n={qs.length} /> من كل الفصول · <Marks n={paper.marks} /> · <Num>{paper.minutes}</Num> دقيقة
            </p>
            <p className="type-label" style={{ margin: 0 }}>
              حلّ على ورقة كأنك في القاعة، واكتب ناتج كل خطوة هنا. لما يخلص الوقت نصحّح كل سؤال خطوة بخطوة. الورقة نفسها لكل الطلاب هذا الأسبوع، وتتغير الأحد.
            </p>
            <p className="type-meta" style={{ margin: 0, display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
              <Icon name="check" size={16} /> المادة محفوظة على جهازك: الورقة والحلول تشتغل بدون نت.
            </p>
            {sample && <p className="type-meta" style={{ margin: 0 }}><SampleBadge /> الأسئلة نماذج تجريبية وليست ورقة وزارية حقيقية.</p>}
            <button className="btn btn-primary btn-block" onClick={() => update((x) => ({ ...x, phase: 'running', endsAt: Date.now() + paper.minutes * 60_000 }))}>
              <Icon name="clock" /> ابدأ الوقت
            </button>
          </section>
        )}

        {s.phase === 'running' && (
          <>
            <div className="progress" aria-hidden><i style={{ inlineSize: `${(left / (paper.minutes * 60)) * 100}%` }} /></div>
            {qs.map((q, i) => (
              <AnswerCard
                key={q.id} q={q} n={i + 1} a={s.answers[q.id]} active={active} fieldRef={fieldRef}
                onFocus={(field, el) => { fieldRef.current = el; setActive(field); }}
                onValue={(order, v) => setAnswer(q.id, (a) => ({ ...a, steps: { ...a.steps, [order]: { ...a.steps[order], value: v } } }))}
                onChoice={(c) => setAnswer(q.id, (a) => ({ ...a, choice: c }))}
              />
            ))}
            {!active && <div className="sticky-cta"><button className="btn btn-primary btn-block" onClick={finish}>أنهيت، صحّح الورقة</button></div>}
            {activeQ && (
              <MathKeypad
                target={fieldRef}
                value={s.answers[activeQ[0]!]?.steps[Number(activeQ[1])]?.value ?? ''}
                onChange={(v) => setAnswer(activeQ[0]!, (a) => ({ ...a, steps: { ...a.steps, [Number(activeQ[1])]: { ...a.steps[Number(activeQ[1])], value: v } } }))}
                onDone={() => { fieldRef.current?.blur(); setActive(null); }}
              />
            )}
          </>
        )}

        {s.phase === 'ticking' && (
          <>
            <p className="type-body" style={{ margin: 0 }}>انتهى الوقت. قارن ورقتك بالخطوات تحت، وأشّر بصدق على اللي كتبته. الخطوات اللي كتبت ناتجها صحّحناها بالفعل.</p>
            {qs.map((q, i) => (hasTicks(q) ? (
              <TickCard key={q.id} q={q} n={i + 1} a={s.answers[q.id]} onTick={(order, t) => setAnswer(q.id, (a) => ({ ...a, steps: { ...a.steps, [order]: { ...a.steps[order], ticked: t } } }))} />
            ) : null))}
            <div className="sticky-cta"><button className="btn btn-primary btn-block" onClick={() => update((x) => ({ ...x, phase: 'done' }))}>احسب المجموع</button></div>
          </>
        )}

        {s.phase === 'done' && (
          <>
            <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
              <span className="type-label">مجموعك في ورقة الأسبوع</span>
              <div className="tally num" aria-label={`${score} من ${paper.marks}`}>{score}<small>/ {paper.marks}</small></div>
              <p className="type-meta" style={{ margin: 0 }} role="status">
                {sync === 'queued' ? 'ما في نت الآن. درجاتك محفوظة على جهازك وتنرسل لما يرجع الاتصال.' : sync === 'sending' ? 'نحفظ درجاتك…' : 'الأسئلة اللي خسرت فيها درجات انحفظت في «أخطائي» للمراجعة.'}
              </p>
              <Link to="/mistakes" className="btn btn-secondary btn-block">افتح أخطائي</Link>
              <button className="btn btn-ghost btn-block" onClick={() => { update(() => fresh()); setSync('idle'); }}><Icon name="refresh" /> حلّ الورقة من جديد</button>
            </section>
            <h2 className="type-section" style={{ margin: 0 }}>التصحيح سؤالاً سؤالاً</h2>
            {qs.map((q, i) => <ResultCard key={q.id} q={q} n={i + 1} r={results[i]!} />)}
          </>
        )}
      </div>
    </>
  );
}
