// The target average (Z20, /goal): the student sets the average they want and the mark they expect in each
// subject; we show the average those marks give, how far it is from the target, and where the most room is.
// Their own estimates, kept on this device only. Admission minimums are the قبول module (Z22, /qabool), linked below.
import { TARGET_MAX, TARGET_MIN, average, marksToTarget, mostRoom } from '@wizary/shared';
import { readChoice } from '../lib/study';
import { usePrefs } from '../lib/companion';
import { Link } from '../lib/router';
import { AppBar, EmptyState, ErrorState, Footer, Num, SkeletonRows } from '../components/ui';
import { mySubjects, useCompanion } from './Companion';

const DEFAULT_EXPECTED = 75;
const startMark = (readiness: number | null) => Math.min(100, Math.max(TARGET_MIN, readiness ?? DEFAULT_EXPECTED));

export function Goal() {
  const choice = readChoice();
  const [prefs, setPrefs] = usePrefs();
  const q = useCompanion(choice);
  // The average counts every subject of the year, not only the ones the student practises here.
  const subjects = q.state === 'ready' ? q.data.subjects : [];
  const practised = new Set(q.state === 'ready' && choice ? mySubjects(q.data.subjects, choice).map((s) => s.id) : []);
  const marks = subjects.map((s) => prefs.expected[s.id] ?? startMark(s.readiness));
  const avg = average(marks);
  const target = prefs.target ?? 90;
  const missing = marksToTarget(marks, target);
  const lo = marks.length ? mostRoom(marks) : -1;
  const setMark = (id: string, v: number) => setPrefs({ expected: { ...Object.fromEntries(subjects.map((s, i) => [s.id, marks[i]!])), [id]: v } });

  return (
    <>
      <AppBar title="هدفي" back="/home" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {!choice && <EmptyState icon="book" title="اختر صفّك أولاً" action={<Link to="/start" className="btn btn-primary btn-block">اختر صفّك</Link>} />}
        {q.state === 'loading' && choice && <SkeletonRows rows={5} />}
        {q.state === 'error' && <ErrorState error={q.error} onRetry={q.reload} />}
        {q.state === 'ready' && subjects.length > 0 && (
          <>
            <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
              <label htmlFor="target" className="type-label">المعدّل الذي تريده</label>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-3)' }}>
                <span className="tally"><span className="num">{target}</span><small>%</small></span>
              </div>
              <input id="target" type="range" min={TARGET_MIN} max={TARGET_MAX} step={0.5} value={target} onChange={(e) => setPrefs({ target: Number(e.target.value) })} style={{ inlineSize: '100%', accentColor: 'var(--accent)', minBlockSize: 44 }} />
            </section>

            <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <span className="type-label">معدّلك لو امتحنت بهذه الدرجات</span>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
                <span className="tally"><span className="num">{avg.toFixed(2)}</span><small>%</small></span>
                <span className="type-meta">المجموع <Num>{marks.reduce((a, b) => a + b, 0)} / {marks.length * 100}</Num></span>
              </div>
              <p className="tint type-body" style={{ margin: 0 }}>
                {missing === 0
                  ? 'هذه الدرجات تحقق هدفك. حافظ عليها.'
                  : (<>ينقصك <Num>{missing}</Num> درجة في المجموع. كل <Num>{subjects.length}</Num> درجات في أي مادة ترفع المعدّل <Num>1%</Num>. أوسع مجال عندك في {subjects[lo]!.nameAr}: فيها <Num>{100 - marks[lo]!}</Num> درجة لم تأخذها بعد.</>)}
              </p>
            </section>

            <section className="card divided" style={{ padding: 0 }}>
              {subjects.map((s, i) => (
                <div key={s.id} className="list-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 'var(--space-1)' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-2)' }}>
                    <label htmlFor={`m-${s.id}`} className="type-body" style={{ flex: 1 }}>{s.nameAr}</label>
                    <span className="type-section num">{marks[i]}</span>
                  </div>
                  <input id={`m-${s.id}`} type="range" min={TARGET_MIN} max={100} step={1} value={marks[i]} onChange={(e) => setMark(s.id, Number(e.target.value))} style={{ inlineSize: '100%', accentColor: 'var(--accent)', minBlockSize: 44 }} />
                  <span className="type-meta">
                    {s.readiness !== null ? (<>جاهزيتك في الأسئلة المصحّحة <Num>{s.readiness}%</Num></>) : practised.has(s.id) && s.total > 0 ? 'ما صحّحت شيئاً منها بعد' : 'تقديرك وحدك: لا أسئلة لها عندنا بعد'}
                  </span>
                </div>
              ))}
            </section>
            {choice?.stage === 12 && (
              <Link to="/qabool" className="btn btn-secondary btn-block">أين قُبل طلاب بهذا المعدّل؟ افتح «قبول»</Link>
            )}
            <p className="type-meta" style={{ margin: 0 }}>هذه تقديراتك أنت، تبقى على جهازك ولا تُرسل لأحد. ليست توقعاً لدرجتك الوزارية.</p>
          </>
        )}
        <Footer />
      </div>
    </>
  );
}
