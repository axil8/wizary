// Internal: Zaid's exam dates (Z27, /dates). Every round of grades 6, 9 and 12: first and last day, results day,
// confirmed with its source, the results site, the hours the internet is cut, and the timetable of papers. Same
// admin token as /switches and /review. Students' phones pick a change up on their next visit with internet.
import { useCallback, useEffect, useState } from 'react';
import { ROUND_AR, gradeLabel, type ExamSitting, type ExamWindow, type Round } from '@wizary/shared';
import { api, ApiErr } from '../lib/api';
import { refreshCalendar } from '../lib/calendar';
import { Link } from '../lib/router';
import { AppBar, ErrorState, SkeletonRows } from '../components/ui';

interface Page { windows: (ExamWindow & { updatedAt: number; updatedBy: string })[]; sittings: ExamSitting[]; subjects: { id: string; stage: number; branch: string; nameAr: string }[] }

const WHY: Record<string, string> = {
  ends_before_start: 'آخر يوم قبل أول يوم.',
  results_before_end: 'موعد النتائج يجب أن يكون بعد آخر يوم.',
  confirmed_needs_source: 'الموعد المؤكَّد يحتاج رابط المصدر.',
  bad_cut_hours: 'ساعات قطع النت: الاثنتان معاً، والنهاية بعد البداية.',
  papers_outside_round: 'في الجدول ورقة خارج هذه الأيام. انقلها أو احذفها أولاً.',
  sitting_outside_window: 'يوم الورقة خارج أيام الدور، أو المادة ليست من هذا الصف.',
  bad_request: 'قيمة غير صحيحة.',
};

const token = () => { try { return sessionStorage.getItem('wz_admin') ?? ''; } catch { return ''; } };
const call = (method: string, path: string, body?: unknown) => api(path, { method, body, headers: { authorization: `Bearer ${token()}` } });

export function Dates() {
  const [page, setPage] = useState<{ data?: Page; error?: ApiErr }>({});
  const [msg, setMsg] = useState<string | null>(null);
  const load = useCallback(async () => {
    try { setPage({ data: await api<Page>('/api/admin/calendar', { headers: { authorization: `Bearer ${token()}` } }) }); } catch (e) { setPage({ error: e as ApiErr }); }
  }, []);
  useEffect(() => void load(), [load]);
  const run = async (f: () => Promise<unknown>, done: string) => {
    setMsg(null);
    try { await f(); setMsg(done); await Promise.all([load(), refreshCalendar()]); } catch (e) { setMsg(WHY[(e as ApiErr).code] ?? 'لم يُحفظ. حاول مرة أخرى.'); }
  };
  const d = page.data;
  return (
    <>
      <AppBar title="مواعيد الامتحانات" back="/switches" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {!token() && <p className="type-body">ادخل برمز المراجعة من <Link to="/switches" style={{ color: 'var(--accent)' }}>صفحة التشغيل</Link> أولاً.</p>}
        <p className="type-meta" style={{ margin: 0 }}>كل موعد تقديري حتى تعلنه الوزارة: عند الإعلان ضع التاريخ وعلّم «مؤكَّد» مع رابط المصدر. أسبوع الامتحانات الهادئ يبدأ قبل أول ورقة بـ 7 أيام.</p>
        {msg && <p className="tint type-body" role="status" style={{ margin: 0 }}>{msg}</p>}
        {!d && !page.error && token() && <SkeletonRows rows={6} />}
        {page.error && <ErrorState error={page.error} onRetry={load} />}
        {d && d.windows.map((w) => (
          <WindowCard key={`${w.stage}-${w.round}-${w.year}`} w={w} sittings={d.sittings.filter((s) => s.stage === w.stage && s.round === w.round && s.year === w.year)}
            subjects={d.subjects.filter((s) => s.stage === w.stage)} run={run} />
        ))}
        {d && <NewRound run={run} stages={[...new Set(d.subjects.map((x) => x.stage))]} />}
      </div>
    </>
  );
}

type Run = (f: () => Promise<unknown>, done: string) => Promise<void>;

function WindowCard({ w, sittings, subjects, run }: { w: ExamWindow; sittings: ExamSitting[]; subjects: Page['subjects']; run: Run }) {
  const [f, setF] = useState(w);
  const [add, setAdd] = useState({ exam: subjects[0]?.id ?? '', day: w.startsOn });
  useEffect(() => setF(w), [w]);
  const key = { stage: w.stage, round: w.round, year: w.year };
  const name = (id: string) => subjects.find((s) => s.id === id)?.nameAr ?? id;
  const text = (k: 'sourceUrl' | 'resultsUrl') => ({ value: f[k] ?? '', onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value.trim() || null }) });
  const date = (k: 'startsOn' | 'endsOn' | 'resultsOn') => ({ type: 'date', value: f[k] ?? '', onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value || (k === 'resultsOn' ? null : f[k]) }) });
  const time = (k: 'cutFrom' | 'cutTo') => ({ type: 'time', value: f[k] ?? '', onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value || null }) });
  const field = (label: string, input: React.ReactNode) => <label className="field"><span className="type-label">{label}</span>{input}</label>;
  return (
    <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
      <h2 className="type-section" style={{ margin: 0 }}>{gradeLabel(w.stage)} · {ROUND_AR[w.round]} · <span className="num">{w.year}</span>{!w.confirmed && <span className="badge badge-sample" style={{ marginInlineStart: 8 }}>تقديري</span>}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
        {field('أول يوم', <input className="input num" dir="ltr" {...date('startsOn')} />)}
        {field('آخر يوم', <input className="input num" dir="ltr" {...date('endsOn')} />)}
        {field('النتائج', <input className="input num" dir="ltr" {...date('resultsOn')} />)}
        <div />
        {field('قطع النت من', <input className="input num" dir="ltr" {...time('cutFrom')} />)}
        {field('إلى', <input className="input num" dir="ltr" {...time('cutTo')} />)}
      </div>
      {field('رابط المصدر (للمؤكَّد)', <input className="input" dir="ltr" placeholder="https://" {...text('sourceUrl')} />)}
      {field('موقع النتائج', <input className="input" dir="ltr" placeholder="https://" {...text('resultsUrl')} />)}
      <label className="type-body" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', minBlockSize: 44 }}>
        <input type="checkbox" checked={f.confirmed} onChange={(e) => setF({ ...f, confirmed: e.target.checked })} style={{ inlineSize: 20, blockSize: 20, accentColor: 'var(--accent)' }} /> مؤكَّد من الوزارة
      </label>
      <button className="btn btn-primary" onClick={() => run(() => call('PUT', '/api/admin/calendar/window', f), 'حُفظ الدور.')}>احفظ الدور</button>

      <h3 className="type-label" style={{ margin: 0 }}>جدول الأوراق</h3>
      {sittings.length === 0 && <p className="type-meta" style={{ margin: 0 }}>لا جدول بعد. بدونه يرى الطالب أول وآخر يوم فقط.</p>}
      {sittings.length > 0 && (
        <div className="divided">
          {sittings.map((s) => (
            <div key={s.examSubjectId} className="list-row" style={{ alignItems: 'center', paddingInline: 0 }}>
              <span className="type-body" style={{ flex: 1 }}>{name(s.examSubjectId)}</span>
              <span className="type-meta num">{s.day}</span>
              <button className="btn btn-ghost" onClick={() => run(() => call('DELETE', '/api/admin/calendar/sitting', { ...key, examSubjectId: s.examSubjectId }), 'حُذفت الورقة.')}>احذف</button>
            </div>
          ))}
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 'var(--space-2)' }}>
        <select className="input" value={add.exam} onChange={(e) => setAdd({ ...add, exam: e.target.value })} aria-label="المادة">
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.nameAr}{s.branch !== 'general' ? ` (${s.branch === 'scientific' ? 'علمي' : 'أدبي'})` : ''}</option>)}
        </select>
        <input className="input num" dir="ltr" type="date" min={w.startsOn} max={w.endsOn} value={add.day} onChange={(e) => setAdd({ ...add, day: e.target.value })} aria-label="اليوم" />
      </div>
      <button className="btn btn-secondary" disabled={!add.exam} onClick={() => run(() => call('PUT', '/api/admin/calendar/sitting', { ...key, examSubjectId: add.exam, day: add.day }), 'أُضيفت الورقة.')}>أضف ورقة</button>
    </section>
  );
}

// The grades come from the page (grades with a national exam), never a list typed here.
function NewRound({ run, stages }: { run: Run; stages: number[] }) {
  const [k, setK] = useState({ stage: stages[0] ?? 0, round: 3 as Round, year: new Date().getFullYear() + 1 });
  return (
    <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <h2 className="type-section" style={{ margin: 0 }}>دور جديد</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-2)' }}>
        <select className="input" value={k.stage} onChange={(e) => setK({ ...k, stage: Number(e.target.value) })} aria-label="الصف">{stages.map((s) => <option key={s} value={s}>{gradeLabel(s)}</option>)}</select>
        <select className="input" value={k.round} onChange={(e) => setK({ ...k, round: Number(e.target.value) as Round })} aria-label="الدور">{([1, 2, 3, 4] as Round[]).map((r) => <option key={r} value={r}>{ROUND_AR[r]}</option>)}</select>
        <input className="input num" dir="ltr" inputMode="numeric" value={k.year} onChange={(e) => setK({ ...k, year: Number(e.target.value.replace(/\D/g, '')) || 0 })} aria-label="السنة" />
      </div>
      <button className="btn btn-secondary" onClick={() => run(() => call('PUT', '/api/admin/calendar/window', { ...k, startsOn: `${k.year}-10-01`, endsOn: `${k.year}-10-07`, resultsOn: null, confirmed: false, sourceUrl: null, resultsUrl: null, cutFrom: '06:00', cutTo: '08:00' }), 'أُضيف الدور. عدّل أيامه أعلاه.')}>أضف الدور</button>
    </section>
  );
}
