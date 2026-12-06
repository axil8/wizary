// Internal: Zaid's review of questions before students see them (Bearer ADMIN_TOKEN, kept in sessionStorage).
// Built for a phone at 390 wide. The queue holds what the machine checks could not prove, a random 10%
// spot check, other drafts and student reports. Once a run's queue is done, the rest of it (proved by the
// checks) goes through with one button. Nothing loaded is shown to students before that.
import { useCallback, useEffect, useState } from 'react';
import { api, ApiErr } from '../lib/api';
import { ROUND_AR, type Round } from '@wizary/shared';
import { MathText } from '../components/Math';
import { Icon } from '../components/Icon';
import { AppBar, EmptyState, ErrorState, Marks, Num, Questions, SampleBadge, SkeletonRows } from '../components/ui';

type Load<T> = { state: 'idle' | 'loading' | 'ready' | 'error'; data?: T; error?: ApiErr };
interface QueueItem { id: string; status: string; source_kind: string; text_md: string; marks: number; number: string | null; year: number | null; round: number | null; reports: number; run_id: string | null; queue_why: 'unproven' | 'spot-check' | 'none' | null }
interface Run { run_id: string; run_title: string; source_kind: string; total: number; queued: number; queue_open: number; rest_open: number; released: number; rejected: number }
type StepState = 'proved' | 'failed' | 'unchecked';
interface Side { model: string | null; final: string | null; agreesWithCas: boolean | null; agreesWithKey?: boolean | null; steps: { textMd: string; marks: number; state: StepState }[] }
interface Pipeline { runTitle: string; verdict: string; queueWhy: string; released: boolean; review: { reasons: { en: string; ar: string }[]; cas: string | null; key?: string | null; aVsB: boolean | null; A: Side; B: Side } }
interface Detail {
  question: { id: string; text_md: string; status: string; source_kind: string; marks: number; year: number | null; round: number | null; source_url: string | null; stage: number; subject_ar: string };
  steps: { ord: number; text_md: string; marks: number; checkable: number }[];
  history: { decision: string; notes: string | null }[];
  pipeline: Pipeline | null;
}

const REVIEWER = 'zaid';
const WHY: Record<string, { label: string; cls: string }> = {
  unproven: { label: 'لم يُثبت', cls: 'badge-bad' },
  'spot-check': { label: 'فحص عشوائي', cls: 'badge-neutral' },
};
const STATE: Record<StepState, { icon: string; text: string; color: string }> = {
  proved: { icon: 'check', text: 'أثبتها الفاحص', color: 'var(--success)' },
  failed: { icon: 'x', text: 'الفاحص وجدها خاطئة', color: 'var(--error)' },
  unchecked: { icon: 'alert', text: 'لم تُفحص آلياً', color: 'var(--text-tertiary)' },
};

function readToken() {
  try { return sessionStorage.getItem('wz_admin') ?? ''; } catch { return ''; }
}

export function Review() {
  const [token, setToken] = useState(readToken);
  const [editToken, setEditToken] = useState(!readToken());
  const [queue, setQueue] = useState<Load<QueueItem[]>>({ state: 'idle' });
  const [runs, setRuns] = useState<Run[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const headers = { authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    if (!token) return;
    setQueue((q) => ({ ...q, state: 'loading' }));
    try {
      const h = { authorization: `Bearer ${token}` };
      const [q, r] = await Promise.all([api<{ items: QueueItem[] }>('/api/admin/review/queue', { headers: h }), api<{ runs: Run[] }>('/api/admin/review/runs', { headers: h })]);
      setQueue({ state: 'ready', data: q.items });
      setRuns(r.runs);
    } catch (e) {
      setQueue({ state: 'error', error: e as ApiErr });
    }
  }, [token]);
  useEffect(() => void load(), [load]);

  const items = queue.data ?? [];
  if (open) {
    const next = items[items.findIndex((i) => i.id === open) + 1]?.id ?? null;
    return <Item id={open} headers={headers} onClose={() => { setOpen(null); void load(); }} onDone={() => { setOpen(next); void load(); }} />;
  }

  return (
    <>
      <AppBar title="مراجعة الأسئلة" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {editToken ? (
          <form className="card" style={{ display: 'grid', gap: 'var(--space-2)' }} onSubmit={(e) => { e.preventDefault(); setEditToken(false); void load(); }}>
            <label className="type-label" htmlFor="tok">رمز المراجعة</label>
            <input id="tok" className="input num" dir="ltr" type="password" autoComplete="off" value={token} onChange={(e) => { setToken(e.target.value); try { sessionStorage.setItem('wz_admin', e.target.value); } catch { /* private mode */ } }} />
            <button className="btn btn-primary" disabled={!token}>دخول</button>
          </form>
        ) : (
          <button className="btn btn-ghost" style={{ justifySelf: 'start' }} onClick={() => setEditToken(true)}><Icon name="key" /> تغيير الرمز</button>
        )}
        {!token && <EmptyState icon="key" title="أدخل رمز المراجعة" body="هذه الصفحة لك وحدك: هنا توافق على الأسئلة قبل أن يراها الطلاب." />}
        {queue.state === 'loading' && <SkeletonRows rows={4} />}
        {queue.state === 'error' && <ErrorState error={queue.error!} onRetry={load} />}
        {queue.state === 'ready' && runs.map((r) => <RunCard key={r.run_id} run={r} headers={headers} onDone={load} />)}
        {queue.state === 'ready' && items.length === 0 && (
          <EmptyState icon="check" title="لا شيء ينتظرك" body="تظهر هنا الأسئلة التي لم يستطع الفحص الآلي إثباتها، و10% مختارة عشوائياً للتأكد، والأسئلة التي بلّغ عنها الطلاب." />
        )}
        {queue.state === 'ready' && items.length > 0 && (
          <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <h2 className="type-section" style={{ margin: 0 }}>تنتظرك: <Questions n={items.length} /></h2>
            <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
              {items.map((i) => (
                <button key={i.id} className="list-row" style={{ inlineSize: '100%', border: 0, font: 'inherit', textAlign: 'start', cursor: 'pointer' }} onClick={() => setOpen(i.id)}>
                  <div style={{ flex: 1, minInlineSize: 0, display: 'grid', gap: 'var(--space-1)' }}>
                    <span style={{ display: 'flex', gap: 'var(--space-1_5)', flexWrap: 'wrap' }}>
                      {i.queue_why && WHY[i.queue_why] && <span className={`badge ${WHY[i.queue_why]!.cls}`}>{WHY[i.queue_why]!.label}</span>}
                      {i.reports > 0 && <span className="badge badge-bad">بلاغات <Num>{i.reports}</Num></span>}
                      {i.source_kind === 'sample' ? <SampleBadge /> : i.year ? <span className="badge badge-neutral"><Num>{i.year}</Num> · {i.round ? ROUND_AR[i.round as Round] : ''}</span> : null}
                    </span>
                    <MathText src={i.text_md.length > 110 ? `${i.text_md.slice(0, 110)}…` : i.text_md} className="type-body" />
                    <span className="type-meta"><Marks n={i.marks} /></span>
                  </div>
                  <Icon name="chevron" />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

/** One loaded run: how far the review got, and "approve the rest" once its queue is done. */
function RunCard({ run, headers, onDone }: { run: Run; headers: Record<string, string>; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  if (run.queue_open === 0 && run.rest_open === 0) return null;
  const approveRest = async () => {
    setBusy(true); setErr(false);
    try { await api(`/api/admin/review/runs/${encodeURIComponent(run.run_id)}/approve-rest`, { headers, body: { reviewer: REVIEWER } }); onDone(); } catch { setErr(true); } finally { setBusy(false); }
  };
  return (
    <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <span style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
        <strong className="type-body" style={{ flex: 1 }}>{run.run_title}</strong>
        {run.source_kind === 'sample' && <SampleBadge />}
      </span>
      <p className="type-meta" style={{ margin: 0 }}>
        <Num>{run.total}</Num> سؤالاً · وافقت على <Num>{run.released}</Num> · رفضت <Num>{run.rejected}</Num>
      </p>
      {run.queue_open > 0 ? (
        <p className="type-body" style={{ margin: 0 }}>راجع أولاً <Questions n={run.queue_open} /> في القائمة أدناه. بعدها يمكنك الموافقة على الباقي (<Num>{run.rest_open}</Num>) دفعة واحدة.</p>
      ) : (
        <>
          <p className="type-body" style={{ margin: 0 }}>الباقي <Questions n={run.rest_open} /> أثبتها الفحص الآلي وتطابق فيها الحلّان.</p>
          <button className="btn btn-primary btn-block" disabled={busy} onClick={approveRest}>وافق على الباقي (<Num>{run.rest_open}</Num>)</button>
        </>
      )}
      {err && <p className="field-error" role="alert" style={{ margin: 0 }}>ما انحفظت الموافقة. حاول مرة ثانية.</p>}
    </section>
  );
}

/** One question: why it is here, the two solvers side by side, what the maths check proved, then a decision. */
function Item({ id, headers, onClose, onDone }: { id: string; headers: Record<string, string>; onClose: () => void; onDone: () => void }) {
  const [d, setD] = useState<Load<Detail>>({ state: 'loading' });
  const [notes, setNotes] = useState('');
  const [showB, setShowB] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fetchIt = useCallback(() => {
    setD({ state: 'loading' });
    api<Detail>(`/api/admin/review/${id}`, { headers }).then((r) => setD({ state: 'ready', data: r }), (e) => setD({ state: 'error', error: e as ApiErr }));
  }, [id]);
  useEffect(() => { fetchIt(); setNotes(''); setErr(null); window.scrollTo(0, 0); }, [fetchIt]);

  const decide = async (decision: 'approve' | 'reject') => {
    setErr(null); setBusy(true);
    try {
      await api(`/api/admin/review/${id}`, { headers, body: { decision, reviewer: REVIEWER, notes: notes || undefined } });
      onDone();
    } catch (e) {
      setErr((e as ApiErr).code === 'sample_cannot_be_approved' ? 'هذا نموذج تجريبي قديم لا يُعتمد. أدخله من ورقة وزارية بمصدر.' : 'ما انحفظ القرار. حاول مرة ثانية.');
    } finally { setBusy(false); }
  };

  const end = <button className="btn btn-ghost" onClick={onClose}>القائمة</button>;
  if (d.state !== 'ready') {
    return (<><AppBar title="سؤال للمراجعة" end={end} /><div className="screen-inner">{d.state === 'error' ? <ErrorState error={d.error!} onRetry={fetchIt} /> : <SkeletonRows rows={5} />}</div></>);
  }
  const { question: q, steps, history, pipeline: p } = d.data!;
  const r = p?.review;
  const proved = r ? r.A.steps.filter((s) => s.state === 'proved').length : 0;
  return (
    <>
      <AppBar title="سؤال للمراجعة" end={end} />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)', paddingBlockEnd: 140 }}>
        <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <span className="type-meta" style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            {q.subject_ar} · الصف <Num>{q.stage}</Num> · <Marks n={q.marks} />
            {q.source_kind === 'sample' ? <SampleBadge /> : q.year ? <span className="badge badge-neutral"><Num>{q.year}</Num> · {q.round ? ROUND_AR[q.round as Round] : ''}</span> : null}
            {q.source_url && <a href={q.source_url} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>المصدر</a>}
          </span>
          <MathText src={q.text_md} className="type-body" />
        </section>

        {p && r && (
          <>
            <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <h2 className="type-section" style={{ margin: 0 }}>لماذا هو هنا</h2>
              {p.queueWhy === 'spot-check' && r.reasons.length === 0 && <p className="type-body" style={{ margin: 0 }}>كل الفحوص نجحت. اختير عشوائياً (10% من الأسئلة) لتتأكد بنفسك أن الفحص يعمل.</p>}
              {p.queueWhy === 'none' && r.reasons.length === 0 && <p className="type-body" style={{ margin: 0 }}>كل الفحوص نجحت.</p>}
              {r.reasons.length > 0 && <ul style={{ margin: 0, paddingInlineStart: 'var(--space-4)', display: 'grid', gap: 'var(--space-1)' }}>{r.reasons.map((x) => <li key={x.en} className="type-body">{x.ar}</li>)}</ul>}
            </section>

            <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
              <h2 className="type-section" style={{ margin: 0 }}>الجواب النهائي</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
                {(['A', 'B'] as const).map((s) => (
                  <div key={s} className="tint" style={{ display: 'grid', gap: 'var(--space-1)', minInlineSize: 0 }}>
                    <span className="type-label">{s === 'A' ? 'الحل الأول' : 'الحل الثاني'}</span>
                    <bdi dir="auto" className="num" style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{r[s].final ?? '—'}</bdi>
                  </div>
                ))}
              </div>
              <p className="type-body" style={{ margin: 0, display: 'flex', gap: 'var(--space-1_5)', alignItems: 'center', color: r.aVsB === false ? 'var(--error)' : undefined }}>
                <Icon name={r.aVsB === false ? 'x' : 'check'} /> {r.aVsB === false ? 'الحلّان مختلفان' : r.aVsB ? 'الحلّان متطابقان' : 'لا جواب واحد للمقارنة'}
              </p>
              {r.key != null && (
                <p className="type-body" style={{ margin: 0 }}>
                  جواب كاتب السؤال: <bdi dir="auto" style={{ fontWeight: 600 }}>{r.key}</bdi> {r.A.agreesWithKey === false ? '(يخالف الحل الأول)' : r.A.agreesWithKey ? '(يطابق الحل الأول)' : ''}
                </p>
              )}
              {r.key == null && <p className="type-body" style={{ margin: 0 }}>
                فاحص الرياضيات: {r.cas ? (<><bdi dir="ltr" className="num">{r.cas}</bdi> {r.A.agreesWithCas === false ? '(يخالف الحل الأول)' : r.A.agreesWithCas ? '(يطابق)' : ''}</>) : 'لا يحسب الجواب بنفسه في هذا السؤال'}
              </p>}
            </section>

            <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <h2 className="type-section" style={{ margin: 0 }}>ما أثبته الفاحص</h2>
              <p className="type-meta" style={{ margin: 0 }}><Num>{proved}</Num> من <Num>{r.A.steps.length}</Num> خطوات الحل الأول أثبتها الفاحص. هذا الحل هو ما يراه الطالب.</p>
              <StepList steps={r.A.steps} />
              <button className="btn btn-ghost" style={{ justifySelf: 'start' }} onClick={() => setShowB((v) => !v)} aria-expanded={showB}>{showB ? 'إخفاء الحل الثاني' : 'عرض الحل الثاني'}</button>
              {showB && <StepList steps={r.B.steps} />}
            </section>
          </>
        )}

        {!p && (
          <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <h2 className="type-section" style={{ margin: 0 }}>الحل المخزّن</h2>
            {steps.map((s) => (
              <div key={s.ord} style={{ display: 'grid', gap: 'var(--space-1)' }}>
                <span className="type-label">الخطوة <Num>{s.ord}</Num> · <Marks n={s.marks} /></span>
                <MathText src={s.text_md} className="type-body" />
              </div>
            ))}
          </section>
        )}

        {history.length > 0 && <p className="type-meta" style={{ margin: 0 }}>سابقاً: {history.map((x) => `${DECISION_AR[x.decision] ?? x.decision}${x.notes ? ` (${x.notes})` : ''}`).join(' · ')}</p>}
        <textarea className="input" rows={2} placeholder="ملاحظة (اختياري)" value={notes} onChange={(e) => setNotes(e.target.value)} style={{ fontSize: 'var(--text-16)', paddingBlock: 'var(--space-2)' }} />
        {err && <p className="field-error" role="alert" style={{ margin: 0 }}>{err}</p>}
      </div>
      <div className="sticky-cta" style={{ insetBlockEnd: 0 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-2)' }}>
          <button className="btn btn-primary" disabled={busy} onClick={() => decide('approve')}>موافق، يظهر للطلاب</button>
          <button className="btn btn-secondary" disabled={busy} style={{ color: 'var(--error)' }} onClick={() => decide('reject')}>رفض</button>
        </div>
      </div>
    </>
  );
}

const DECISION_AR: Record<string, string> = { approve: 'موافقة', reject: 'رفض', edit: 'تعديل', report: 'بلاغ طالب' };

function StepList({ steps }: { steps: Side['steps'] }) {
  return (
    <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 'var(--space-2)' }}>
      {steps.map((s, i) => {
        const st = STATE[s.state];
        return (
          <li key={i} style={{ display: 'grid', gap: 'var(--space-1)', borderBlockStart: 'var(--stroke) solid var(--border-secondary)', paddingBlockStart: 'var(--space-2)' }}>
            <span className="type-label" style={{ display: 'flex', gap: 'var(--space-1_5)', alignItems: 'center', color: st.color }}>
              <Icon name={st.icon} /> الخطوة <Num>{i + 1}</Num> · {st.text} · <span style={{ color: 'var(--text-secondary)' }}><Marks n={s.marks} /></span>
            </span>
            <MathText src={s.textMd} className="type-body" />
          </li>
        );
      })}
    </ol>
  );
}
