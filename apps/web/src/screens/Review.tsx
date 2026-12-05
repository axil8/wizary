// Internal: a subject teacher verifies drafts and student reports. Bearer ADMIN_TOKEN, kept in sessionStorage.
import { useCallback, useEffect, useState } from 'react';
import { api, ApiErr } from '../lib/api';
import { ROUND_AR, type Round } from '@wizary/shared';
import { MathText } from '../components/Math';
import { AppBar, EmptyState, ErrorState, Num, SampleBadge, SkeletonRows } from '../components/ui';

interface QueueItem { id: string; status: string; source_kind: string; text_md: string; marks: number; year: number | null; round: number | null; reports: number }
interface Detail { question: { id: string; text_md: string; hint_md: string | null; status: string; source_kind: string; year: number | null; round: number | null; source_url: string | null }; steps: { ord: number; text_md: string; marks: number }[]; history: { reviewer: string; decision: string; notes: string | null }[] }

function readToken() {
  try { return sessionStorage.getItem('wz_admin') ?? ''; } catch { return ''; }
}

export function Review() {
  const [token, setToken] = useState(readToken);
  const [reviewer, setReviewer] = useState('مراجع');
  const [queue, setQueue] = useState<{ state: 'idle' | 'loading' | 'ready' | 'error'; items: QueueItem[]; error?: ApiErr }>({ state: 'idle', items: [] });
  const [open, setOpen] = useState<string | null>(null);
  const h = { authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    if (!token) return;
    setQueue((q) => ({ ...q, state: 'loading' }));
    try {
      const r = await api<{ items: QueueItem[] }>('/api/admin/review/queue', { headers: { authorization: `Bearer ${token}` } });
      setQueue({ state: 'ready', items: r.items });
    } catch (e) {
      setQueue({ state: 'error', items: [], error: e as ApiErr });
    }
  }, [token]);
  useEffect(() => void load(), [load]);

  return (
    <>
      <AppBar title="مراجعة الأسئلة" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <div className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <label className="type-label" htmlFor="tok">رمز المراجعة</label>
          <input id="tok" className="input num" dir="ltr" type="password" value={token} onChange={(e) => { setToken(e.target.value); try { sessionStorage.setItem('wz_admin', e.target.value); } catch { /* private mode */ } }} />
          <label className="type-label" htmlFor="rev">اسمك المختصر كمراجع</label>
          <input id="rev" className="input" style={{ fontSize: 'var(--text-16)' }} value={reviewer} onChange={(e) => setReviewer(e.target.value)} maxLength={40} />
        </div>
        {!token && <EmptyState icon="key" title="أدخل رمز المراجعة" body="هذه الصفحة للمدرّسين المراجعين فقط." />}
        {queue.state === 'loading' && <SkeletonRows rows={4} />}
        {queue.state === 'error' && <ErrorState error={queue.error!} onRetry={load} />}
        {queue.state === 'ready' && queue.items.length === 0 && (
          <EmptyState icon="check" title="لا شيء للمراجعة" body="تظهر هنا الأسئلة المُدخلة حديثاً من الأوراق الوزارية، والأسئلة التي بلّغ عنها الطلاب." />
        )}
        {queue.state === 'ready' && queue.items.length > 0 && !open && (
          <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
            {queue.items.map((i) => (
              <button key={i.id} className="list-row" style={{ inlineSize: '100%', border: 0, font: 'inherit', textAlign: 'start', cursor: 'pointer' }} onClick={() => setOpen(i.id)}>
                <div style={{ flex: 1, display: 'grid', gap: 'var(--space-1)' }}>
                  <MathText src={i.text_md.slice(0, 120)} className="type-body" />
                  <span className="type-meta" style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
                    {i.year ? (<><Num>{i.year}</Num> · {i.round ? ROUND_AR[i.round as Round] : ''}</>) : <SampleBadge />}
                    · <Num>{i.marks}</Num> درجات · {i.status === 'draft' ? 'مسودة' : i.status}
                    {i.reports > 0 && <span className="badge badge-bad">بلاغات <Num>{i.reports}</Num></span>}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
        {open && (
          <Editor
            id={open}
            headers={h}
            reviewer={reviewer}
            onDone={async () => {
              const idx = queue.items.findIndex((i) => i.id === open);
              await load();
              setOpen(queue.items[idx + 1]?.id ?? null);
            }}
            onClose={() => setOpen(null)}
          />
        )}
      </div>
    </>
  );
}

function Editor({ id, headers, reviewer, onDone, onClose }: { id: string; headers: Record<string, string>; reviewer: string; onDone: () => void; onClose: () => void }) {
  const [d, setD] = useState<Detail | null>(null);
  const [text, setText] = useState('');
  const [steps, setSteps] = useState<{ textMd: string; marks: number }[]>([]);
  const [notes, setNotes] = useState('');
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    void api<Detail>(`/api/admin/review/${id}`, { headers }).then((r) => {
      setD(r);
      setText(r.question.text_md);
      setSteps(r.steps.map((s) => ({ textMd: s.text_md, marks: s.marks })));
    });
  }, [id]);
  if (!d) return <SkeletonRows rows={3} />;
  const total = steps.reduce((a, s) => a + (Number(s.marks) || 0), 0);
  const decide = async (decision: 'approve' | 'reject' | 'edit') => {
    setErr(null);
    try {
      await api(`/api/admin/review/${id}`, { headers, body: { decision, reviewer, notes: notes || undefined, textMd: text, steps } });
      onDone();
    } catch (e) {
      setErr((e as ApiErr).code === 'sample_cannot_be_approved' ? 'السؤال التجريبي لا يُعتمد. أدخله من ورقة وزارية بمصدر.' : 'ما انحفظ القرار. حاول مرة ثانية.');
    }
  };
  return (
    <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
      <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
        <span className="type-section" style={{ flex: 1 }}>{d.question.year ? (<><Num>{d.question.year}</Num> · {d.question.round ? ROUND_AR[d.question.round as Round] : ''}</>) : <SampleBadge />}</span>
        {d.question.source_url && <a className="type-label" href={d.question.source_url} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>المصدر</a>}
        <button className="btn btn-ghost" onClick={onClose}>رجوع للقائمة</button>
      </div>
      <div className="tint"><MathText src={text} className="type-body" /></div>
      <textarea className="input" dir="auto" rows={3} value={text} onChange={(e) => setText(e.target.value)} style={{ fontSize: 'var(--text-14)', paddingBlock: 'var(--space-2)' }} />
      {steps.map((s, i) => (
        <div key={i} style={{ display: 'grid', gap: 'var(--space-1_5)', borderBlockStart: 'var(--stroke) solid var(--border-secondary)', paddingBlockStart: 'var(--space-2)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
            <span className="type-label" style={{ flex: 1 }}>الخطوة <Num>{i + 1}</Num></span>
            <input aria-label="الدرجة" className="input num" type="number" min={0} max={50} value={s.marks} style={{ inlineSize: 72, fontSize: 'var(--text-16)' }} onChange={(e) => setSteps((st) => st.map((x, j) => (j === i ? { ...x, marks: Number(e.target.value) } : x)))} />
          </div>
          <MathText src={s.textMd} className="type-body" />
          <textarea className="input" dir="auto" rows={2} value={s.textMd} onChange={(e) => setSteps((st) => st.map((x, j) => (j === i ? { ...x, textMd: e.target.value } : x)))} style={{ fontSize: 'var(--text-14)', paddingBlock: 'var(--space-2)' }} />
        </div>
      ))}
      <p className="type-section" style={{ margin: 0 }}>المجموع: <Num>{total}</Num></p>
      <textarea className="input" rows={2} placeholder="ملاحظات (اختياري)" value={notes} onChange={(e) => setNotes(e.target.value)} style={{ fontSize: 'var(--text-14)', paddingBlock: 'var(--space-2)' }} />
      {d.history.length > 0 && <p className="type-meta" style={{ margin: 0 }}>سابقاً: {d.history.map((x) => `${x.decision}${x.notes ? ` (${x.notes})` : ''}`).join(' · ')}</p>}
      {err && <p className="field-error" role="alert" style={{ margin: 0 }}>{err}</p>}
      <div style={{ display: 'grid', gap: 'var(--space-2)', gridTemplateColumns: '1fr 1fr 1fr' }}>
        <button className="btn btn-primary" disabled={d.question.source_kind !== 'past-paper'} onClick={() => decide('approve')}>اعتماد</button>
        <button className="btn btn-secondary" onClick={() => decide('edit')}>حفظ التعديل</button>
        <button className="btn btn-secondary" style={{ color: 'var(--error)' }} onClick={() => decide('reject')}>رفض</button>
      </div>
    </section>
  );
}
