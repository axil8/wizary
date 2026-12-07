// The free self-check (صحّح حلّي): solve on paper, then type each key step's result or tick it against the
// stored solution. Code marks it (POST /api/check): no AI, no photo, no daily limit, free for everyone.
import { useRef, useState } from 'react';
import type { CheckExpect, CheckForm, CheckResult } from '@wizary/shared';
import { api, ApiErr, useApi } from '../lib/api';
import { Link } from '../lib/router';
import { errorText } from '../lib/errors';
import { MathText } from '../components/Math';
import { Icon } from '../components/Icon';
import { MathKeypad } from '../components/MathKeypad';
import { SimilarQuestions } from '../components/Similar';
import { useModuleOn } from '../lib/modules';
import { GuidedStep, useProbes } from '../modules/guided';
import { AppBar, ErrorState, EmptyState, Marks, Num, SampleBadge, SkeletonRows } from '../components/ui';

const PROMPT: Record<CheckExpect, string> = {
  value: 'اكتب ناتج هذه الخطوة',
  equation: 'اكتب المعادلة التي وصلت إليها',
  set: 'اكتب الحلول، وافصل بينها بفاصلة',
  tuple: 'اكتب الناتج بالترتيب، مثل (2, 3)',
  interval: 'اكتب الفترة أو المتباينة، مثل x > 3',
};

export function MarkScreen({ id }: { id: string }) {
  const f = useApi<{ form: CheckForm }>(`/api/check/${encodeURIComponent(id)}`);
  return (
    <>
      <AppBar title="صحّح حلّي" back={`/q/${id}`} />
      {f.state === 'loading' && <div className="screen-inner" aria-busy="true"><SkeletonRows rows={4} /></div>}
      {f.state === 'error' && <div className="screen-inner"><ErrorState error={f.error} onRetry={f.reload} /></div>}
      {f.state === 'ready' &&
        (f.data.form.mode !== 'choice' && f.data.form.steps.length === 0 ? (
          <div className="screen-inner"><EmptyState title="ما عندنا سلّم درجات لهذا السؤال بعد" body="راجع الحل النموذجي وقارن حلّك به." /></div>
        ) : (
          <Checker key={id} form={f.data.form} />
        ))}
    </>
  );
}

type Answers = Record<number, { value: string; ticked: boolean }>;

function Checker({ form }: { form: CheckForm }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [active, setActive] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [unreadable, setUnreadable] = useState<number | null>(null);
  const [error, setError] = useState<ApiErr | null>(null);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const fieldRef = useRef<HTMLInputElement | null>(null);

  const set = (order: number, patch: Partial<{ value: string; ticked: boolean }>) => {
    setAnswers((a) => ({ ...a, [order]: { value: '', ticked: false, ...a[order], ...patch } }));
    if (unreadable === order) setUnreadable(null);
  };

  async function submit(choice?: number) {
    setBusy(true);
    setError(null);
    setActive(null);
    try {
      const body = {
        questionId: form.questionId,
        answers: form.steps.map((s) => ({ order: s.order, value: answers[s.order]?.value ?? '', ticked: answers[s.order]?.ticked ?? false })),
        choice,
      };
      const { result } = await api<{ result: CheckResult }>('/api/check', { body });
      setResult(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      const err = e instanceof ApiErr ? e : new ApiErr(0, 'network');
      if (err.code === 'answer_unreadable') {
        // The API names the step in its message ("step 2"); fall back to the first typed step.
        const typed = form.steps.find((s) => s.input === 'type' && (answers[s.order]?.value ?? '').trim());
        const n = Number(/(\d+)/.exec(err.detail ?? '')?.[1]);
        setUnreadable(Number.isFinite(n) && n > 0 ? n : typed?.order ?? null);
      } else setError(err);
    } finally {
      setBusy(false);
    }
  }

  const again = () => {
    setResult(null);
    setPicked(null);
  };

  const question = (
    <details className="card" open>
      <summary className="type-label" style={{ cursor: 'pointer', display: 'flex', gap: 'var(--space-2)', alignItems: 'center', minBlockSize: 44 }}>
        السؤال · <Marks n={form.marks} /> {form.sourceKind === 'sample' && <SampleBadge />}
      </summary>
      <div style={{ marginBlockStart: 'var(--space-3)' }}><MathText src={form.textMd} className="type-body" /></div>
    </details>
  );

  if (result) return <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>{question}<Result form={form} result={result} again={again} /></div>;

  const activeStep = form.steps.find((s) => s.order === active);
  return (
    <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)', paddingBlockEnd: active !== null ? 320 : form.mode === 'choice' ? undefined : 96 }}>
      {question}

      {form.mode === 'choice' && form.choices ? (
        <section style={{ display: 'grid', gap: 'var(--space-2)' }} aria-label="الخيارات">
          <p className="type-label" style={{ margin: 0 }}>اختر الجواب الصحيح. نصححه فوراً.</p>
          {form.choices.map((c, i) => (
            <button
              key={i}
              className="ck-choice"
              aria-pressed={picked === i}
              disabled={busy}
              onClick={() => {
                setPicked(i);
                void submit(i);
              }}
            >
              <span className="badge badge-neutral num">{String.fromCharCode(65 + i)}</span>
              <MathText src={c} className="type-body" />
            </button>
          ))}
        </section>
      ) : (
        <>
          <p className="type-label" style={{ margin: 0 }}>
            {form.mode === 'steps'
              ? 'حلّ السؤال على ورقتك أولاً، ثم اكتب ناتج كل خطوة كما وصلت إليه. أي طريقة صحيحة تصل للناتج نفسه تأخذ الدرجة. التصحيح يتوقف عند أول خطوة خاطئة، مثل سلّم الوزاري.'
              : 'حلّ السؤال على ورقتك أولاً، ثم أشّر على كل نقطة ذكرتها في جوابك. كل نقطة لها درجتها.'}
          </p>
          {form.mode === 'steps' && (
            // Z25: the paid photo reading. `Link` renders nothing while photo_marking is off.
            <Link to={`/q/${form.questionId}/photo`} className="btn btn-secondary btn-block"><Icon name="camera" /> أو صوّر حلّك ونقرأه لك</Link>
          )}
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-3)' }}>
            {form.steps.map((s) => {
              const a = answers[s.order];
              return (
                <li key={s.order} className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <span className="type-section">{form.mode === 'short' ? 'النقطة' : 'الخطوة'} <Num>{s.order}</Num></span>
                    <span className="badge badge-neutral"><Marks n={s.marks} /></span>
                  </div>
                  {s.input === 'type' ? (
                    <>
                      <label className="type-meta" htmlFor={`step-${s.order}`}>{PROMPT[s.expect ?? 'value']}</label>
                      <input
                        id={`step-${s.order}`}
                        ref={active === s.order ? fieldRef : undefined}
                        className="mk-field"
                        inputMode="none"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        dir="ltr"
                        value={a?.value ?? ''}
                        placeholder="اضغط هنا لتكتب"
                        aria-invalid={unreadable === s.order}
                        aria-describedby={unreadable === s.order ? `err-${s.order}` : undefined}
                        onFocus={(e) => {
                          fieldRef.current = e.currentTarget;
                          setActive(s.order);
                        }}
                        onChange={(e) => set(s.order, { value: e.target.value })}
                      />
                      {unreadable === s.order && (
                        <p id={`err-${s.order}`} className="type-meta" role="alert" style={{ margin: 0, color: 'var(--error)' }}>
                          ما قدرنا نقرأ هذا السطر. راجع الأقواس والرموز. ما انحسبت عليك محاولة.
                        </p>
                      )}
                    </>
                  ) : (
                    <label className="ck-row">
                      <input type="checkbox" checked={a?.ticked ?? false} onChange={(e) => set(s.order, { ticked: e.target.checked })} />
                      <span style={{ display: 'grid', gap: 'var(--space-1)' }}>
                        <span className="tint"><MathText src={s.tickMd ?? ''} className="type-body" /></span>
                        <span className="type-meta">{form.mode === 'short' ? 'ذكرت هذه النقطة في جوابي' : 'كتبت هذه الخطوة في حلّي'}</span>
                      </span>
                    </label>
                  )}
                </li>
              );
            })}
          </ol>
          {error && (
            <section className="card" role="alert" style={{ display: 'grid', gap: 'var(--space-2)', textAlign: 'center' }}>
              <p className="type-section" style={{ margin: 0 }}>{errorText(error)}</p>
            </section>
          )}
          {active === null && (
            <div className="sticky-cta">
              <button className="btn btn-primary btn-block" disabled={busy} onClick={() => void submit()}>
                <Icon name="check" /> {busy ? 'نصحّح…' : 'صحّح'}
              </button>
            </div>
          )}
        </>
      )}

      {form.mode === 'choice' && error && (
        <section className="card" role="alert" style={{ textAlign: 'center' }}><p className="type-section" style={{ margin: 0 }}>{errorText(error)}</p></section>
      )}

      {activeStep && (
        <MathKeypad
          target={fieldRef}
          value={answers[activeStep.order]?.value ?? ''}
          onChange={(v) => set(activeStep.order, { value: v })}
          onDone={() => {
            fieldRef.current?.blur();
            setActive(null);
          }}
        />
      )}
    </div>
  );
}

const STATUS_TEXT = {
  right: 'صحيحة',
  ticked: 'أشّرت عليها',
  wrong: 'غير صحيحة',
  unticked: 'لم تؤشّر عليها',
  'not-reached': 'لم تُصحّح، توقّف التصحيح قبلها',
} as const;

function Result({ form, result, again }: { form: CheckForm; result: CheckResult; again: () => void }) {
  const similarOn = useModuleOn('similar');
  const reportOn = useModuleOn('report');
  const guidedOn = useModuleOn('guided');
  // Z28: while the guiding question for the stopped step is open, no worked step is shown (a later step would
  // give the answer away too). Module off, no question for that step, or "show me": everything as before.
  const probes = useProbes(form.questionId, guidedOn && result.stoppedAt !== null);
  const [shown, setShown] = useState(false);
  const guideList = probes.state === 'ready' ? probes.data.probes.filter((p) => p.step === result.stoppedAt) : [];
  const guiding = guidedOn && result.stoppedAt !== null && !shown && (probes.state === 'loading' || guideList.length > 0);
  const [reported, setReported] = useState(false);
  return (
    <>
      <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <span className="type-label">درجتك</span>
        <div className="tally num" aria-label={`${result.score} من ${result.max}`}>
          {result.score}<small>/ {result.max}</small>
        </div>
        <p className="type-body" style={{ margin: 0 }}>
          {result.score === result.max
            ? 'أحسنت. أخذت الدرجة كاملة.'
            : result.stoppedAt !== null
              ? <>توقّف التصحيح عند الخطوة <Num>{result.stoppedAt}</Num>. راجع الخطوة الصحيحة تحتها.</>
              : 'راجع ما فاتك تحت.'}
        </p>
        <p className="type-meta" style={{ margin: 0 }}>تصحيح ذاتي مجاني: قارنّا نواتجك بسلّم الدرجات المخزّن.</p>
      </section>

      {result.choice && form.choices && (
        <section style={{ display: 'grid', gap: 'var(--space-2)' }} aria-label="الخيارات">
          {form.choices.map((c, i) => (
            <div key={i} className={`ck-choice ${i === result.choice!.correct ? 'ok' : i === result.choice!.picked ? 'bad' : ''}`}>
              <span className="badge badge-neutral num">{String.fromCharCode(65 + i)}</span>
              <MathText src={c} className="type-body" />
              {i === result.choice!.correct && <span style={{ marginInlineStart: 'auto', color: 'var(--success)' }}><Icon name="check" label="الجواب الصحيح" /></span>}
              {i === result.choice!.picked && i !== result.choice!.correct && <span style={{ marginInlineStart: 'auto', color: 'var(--error)' }}><Icon name="x" label="اختيارك" /></span>}
            </div>
          ))}
        </section>
      )}

      {result.steps.length > 0 && (
        <ol className="card divided" style={{ listStyle: 'none', margin: 0, paddingBlock: 0 }} aria-label="التصحيح خطوة بخطوة">
          {result.steps.map((s) => {
            const ok = s.awarded === s.max;
            const reached = s.status !== 'not-reached';
            return (
              <li key={s.order} style={{ display: 'grid', gap: 'var(--space-2)', paddingBlock: 'var(--space-3)' }}>
                <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
                  <span style={{ color: !reached ? 'var(--text-tertiary)' : ok ? 'var(--success)' : 'var(--error)', display: 'grid' }}>
                    <Icon name={!reached ? 'clock' : ok ? 'check' : 'x'} label={STATUS_TEXT[s.status]} />
                  </span>
                  <span className="type-section" style={{ flex: 1 }}>{result.mode === 'short' ? 'النقطة' : 'الخطوة'} <Num>{s.order}</Num></span>
                  <span className={`badge ${ok ? 'badge-ok' : reached ? 'badge-bad' : 'badge-neutral'}`}>
                    حصلت على <Num>{s.awarded}</Num> من <Num>{s.max}</Num>
                  </span>
                </div>
                <p className="type-meta" style={{ margin: 0 }}>{STATUS_TEXT[s.status]}</p>
                {s.typed && (
                  <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}>
                    كتبت: <span dir="ltr" className="num" style={{ unicodeBidi: 'isolate' }}>{s.typed}</span>
                  </p>
                )}
                {!ok && guiding && s.order === result.stoppedAt && (probes.state === 'ready'
                  ? <GuidedStep list={guideList} again={again} onShow={() => setShown(true)} />
                  : <div className="skeleton" style={{ blockSize: 72, borderRadius: 'var(--radius-md)' }} />)}
                {!ok && !guiding && (
                  <div className="tint">
                    <span className="type-meta" style={{ display: 'block', marginBlockEnd: 'var(--space-1)' }}>{result.mode === 'short' ? 'النقطة المطلوبة' : 'الخطوة الصحيحة'}</span>
                    <MathText src={s.solutionMd} className="type-body" />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {similarOn && result.score < result.max && (
        <section style={{ display: 'grid', gap: 'var(--space-2)' }} aria-label="سؤال مشابه">
          <h2 className="type-section" style={{ margin: 0 }}>تمرّن الآن على سؤال مشابه</h2>
          <SimilarQuestions questionId={form.questionId} limit={2} />
        </section>
      )}

      <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <Link to={`/q/${form.questionId}`} className="btn btn-primary btn-block">اعرض الحل كاملاً</Link>
        <button className="btn btn-secondary btn-block" onClick={again}><Icon name="refresh" /> حاول مرة ثانية</button>
        <Link to="/bank" className="btn btn-ghost btn-block">سؤال آخر</Link>
        {reportOn && <button
          className="btn btn-ghost"
          style={{ color: 'var(--text-tertiary)', fontWeight: 400 }}
          disabled={reported}
          onClick={async () => {
            const typed = result.steps.map((s) => `${s.order}:${s.typed ?? (s.status === 'ticked' ? '+' : '-')}`).join(' ');
            await api('/api/report', { body: { questionId: form.questionId, note: `self-check ${result.score}/${result.max} ${typed}`.slice(0, 500) } }).catch(() => undefined);
            setReported(true);
          }}
        >
          <Icon name="flag" size={16} /> {reported ? 'وصلنا بلاغك. شكراً.' : 'جوابي صحيح والتصحيح غلط؟ بلّغنا'}
        </button>}
      </div>
    </>
  );
}
