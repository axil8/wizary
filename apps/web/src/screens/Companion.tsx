// The exam-year companion (Z20): the home screen when the `companion` module is on. Countdown to the exam,
// today's short plan, the target average, and every subject's readiness. Built from stored data only; the
// target, expected marks and the plan stay on this device (lib/companion.ts).
import { useEffect, useMemo } from 'react';
import { DAILY_MINUTES, EXAM_DATES, average, baghdadDay, baghdadDayStart, buildPlan, dayDiff, daysUntilExam, isExamStage, roundOneStart, marksToTarget, stageAr, type QuestionSummary, type StudyChoice } from '@wizary/shared';
import { useApi } from '../lib/api';
import { Link } from '../lib/router';
import { useSession } from '../lib/session';
import { S } from '../lib/strings';
import { readChoice } from '../lib/study';
import { usePrefs, type DeviceTask } from '../lib/companion';
import { useModuleOn } from '../lib/modules';
import { useCalendar } from '../lib/calendar';
import { MathText } from '../components/Math';
import { ShareLinks } from '../modules/share';
import { Icon } from '../components/Icon';
import { LearnCard } from '../modules/learn';
import { AppBar, Count, EmptyState, ErrorState, Footer, Num, SkeletonRows } from '../components/ui';

export interface CompanionSubject {
  id: string; nameAr: string; open: boolean; total: number; done: number; score: number; max: number;
  readiness: number | null; lastAt: number | null; next: QuestionSummary[];
}
export interface CompanionData { subjects: CompanionSubject[]; due: QuestionSummary[]; doneSince: string[] }

export const companionPath = (c: StudyChoice, now: number) =>
  `/api/companion?stage=${c.stage}&branch=${c.branch}&since=${baghdadDayStart(now)}`;

/** The student's own subjects when they picked some, else every subject of their year. */
export const mySubjects = (all: CompanionSubject[], c: StudyChoice) =>
  c.subjects.length ? all.filter((s) => c.subjects.includes(s.id)) : all;

const firstLine = (md: string) => (md.length > 80 ? md.slice(0, md.lastIndexOf(' ', 80)) + '…' : md);
const Days = ({ n }: { n: number }) => <Count n={n} one="يوم واحد" two="يومان" few="أيام" many="يوماً" />;

export function Companion() {
  const choice = readChoice();
  const now = Date.now();
  const s = useSession();
  const mockOn = useModuleOn('mock');
  const paperOn = useModuleOn('weekly_paper');
  const [prefs, setPrefs] = usePrefs();
  const calendar = useCalendar();
  const q = useApi<CompanionData>(choice ? companionPath(choice, now) : null);
  const today = baghdadDay(now);
  const subjects = q.state === 'ready' && choice ? mySubjects(q.data.subjects, choice) : [];

  // Today's plan is made once per Baghdad day (or when the minutes change) and then kept, so it does not
  // reshuffle as questions get solved. Ticks come from the server: what was marked since midnight.
  const fresh = !prefs.plan || prefs.plan.day !== today || prefs.plan.minutes !== prefs.minutes;
  useEffect(() => {
    if (q.state !== 'ready' || !choice || !fresh) return;
    const name = new Map(q.data.subjects.map((x) => [x.id, x.nameAr]));
    const info = new Map([...q.data.due, ...subjects.flatMap((x) => x.next)].map((x) => [x.id, x]));
    const tasks: DeviceTask[] = buildPlan({
      subjects: subjects.filter((x) => x.open).map((x) => ({ id: x.id, readiness: x.readiness, lastAt: x.lastAt, expected: prefs.expected[x.id] ?? null, next: x.next.map((n) => ({ id: n.id, marks: n.marks })) })),
      due: q.data.due.map((d) => ({ id: d.id, examSubjectId: d.examSubjectId, marks: d.marks })),
      minutes: prefs.minutes,
      now,
    }).map((t) => ({ ...t, textMd: info.get(t.questionId)?.textMd ?? '', marks: info.get(t.questionId)?.marks ?? 0, subjectAr: name.get(t.examSubjectId) ?? '' }));
    setPrefs({ plan: { day: today, minutes: prefs.minutes, tasks } });
  }, [q.state, fresh]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!choice) {
    return (
      <>
        <AppBar title={S.appName} />
        <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
          <EmptyState icon="book" title="بأي صف أنت؟" body="نحتاج صفّك وموادك لنعدّ لك الأيام ونرتّب خطة اليوم. يبقى الاختيار على جهازك." action={<Link to="/start" className="btn btn-primary btn-block">اختر صفّك</Link>} />
          <Footer />
        </div>
      </>
    );
  }

  // Z27: the dates are settings (/dates); the built-in 2027 guesses are only the fallback before the first read.
  const r1 = roundOneStart(calendar, choice.stage, now);
  const days = r1 ? dayDiff(today, r1.day) : daysUntilExam(choice.stage, now);
  // Z23: a grade without a national exam has no countdown; the card is left out.
  const confirmed = r1 ? r1.confirmed : isExamStage(choice.stage) ? EXAM_DATES[choice.stage].confirmed : false;
  const plan = !fresh ? prefs.plan : null;
  const done = new Set(q.state === 'ready' ? q.data.doneSince : []);
  const doneCount = plan ? plan.tasks.filter((t) => done.has(t.questionId)).length : 0;
  const marks = subjects.map((x) => prefs.expected[x.id] ?? null);
  const allSet = marks.length > 0 && marks.every((m) => m !== null);
  const est = allSet ? average(marks as number[]) : null;

  return (
    <>
      <AppBar title={S.appName} end={<Link to="/settings" className="icon-btn" aria-label="الإعدادات"><Icon name="settings" /></Link>} />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <p className="type-label" style={{ margin: 0 }}>
          {stageAr(choice.stage, choice.branch)} · <Link to="/start" style={{ color: 'var(--accent)' }}>غيّر</Link>
          {s && s.session.kind === 'free' && (<> · <Link to="/pin" style={{ color: 'var(--accent)' }}>أدخل الرمز</Link></>)}
        </p>
        <LearnCard />

        {days !== null && <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
          {days > 0 ? (
            <>
              <span className="type-label">باقي على الدور الأول{confirmed ? '' : ' نحو'}</span>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
                <span className="tally" style={{ fontSize: 'var(--text-32)' }}><Days n={days} /></span>
                {!confirmed && <span className="badge badge-sample">موعد تقديري</span>}
              </div>
              {!confirmed && <span className="type-meta">الوزارة لم تعلن جدول <Num>2027</Num> بعد. نحدّث العدّ عند الإعلان.</span>}
            </>
          ) : (
            <span className="type-section">{days === 0 ? 'اليوم أول أيام الامتحان. بالتوفيق.' : 'بدأ الدور الأول. استمر في المراجعة للمواد الباقية.'}</span>
          )}
        </section>}

        <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-2)' }}>
            <h2 className="type-section" style={{ margin: 0, flex: 1 }}>خطة اليوم</h2>
            {plan && plan.tasks.length > 0 && <span className="type-meta num">{doneCount} / {plan.tasks.length}</span>}
          </div>
          {plan && plan.tasks.length > 0 && <div className="progress"><i style={{ inlineSize: `${(doneCount / plan.tasks.length) * 100}%` }} /></div>}
          {(q.state === 'loading' || (q.state === 'ready' && !plan)) && <SkeletonRows rows={3} />}
          {q.state === 'error' && <ErrorState error={q.error} onRetry={q.reload} />}
          {plan && plan.tasks.length === 0 && (
            <p className="type-label" style={{ margin: 0 }}>لا أسئلة جديدة لموادك الآن. نضيف الأسئلة بعد مراجعتها، وأخطاؤك ترجع لك في موعدها.</p>
          )}
          {plan && plan.tasks.length > 0 && (
            <ol className="divided" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {plan.tasks.map((t) => <PlanRow key={t.questionId} t={t} done={done.has(t.questionId)} />)}
            </ol>
          )}
          {doneCount > 0 && plan && doneCount === plan.tasks.length && <p className="tint type-body" style={{ margin: 0 }}>خلّصت خطة اليوم. الراحة جزء من المراجعة.</p>}
          <div className="chips" role="group" aria-label="دقائق اليوم">
            {DAILY_MINUTES.map((m) => (
              <button key={m} className="chip" aria-pressed={prefs.minutes === m} onClick={() => setPrefs({ minutes: m })}><Num>{m}</Num> دقيقة</button>
            ))}
          </div>
          <span className="type-meta">الخطة تُبنى من أخطائك ومن المواد التي لم تلمسها هذا الأسبوع. إن فاتك يوم فلا شيء يضيع: خطة الغد تبدأ من حيث أنت.</span>
        </section>

        <Link to="/goal" className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', textDecoration: 'none', color: 'inherit' }}>
          <span style={{ color: 'var(--accent)' }}><Icon name="flag" size={24} /></span>
          <span style={{ flex: 1, display: 'grid', gap: 2 }}>
            <span className="type-section">{prefs.target === null ? 'حدّد معدّلك الهدف' : (<>هدفك <Num>{prefs.target}%</Num></>)}</span>
            <span className="type-meta">
              {prefs.target === null || est === null
                ? 'ضع الدرجة التي تتوقعها في كل مادة، ونحسب معدّلك وكم ينقصك.'
                : marksToTarget(marks as number[], prefs.target) === 0
                  ? (<>تقديرك <Num>{est}%</Num> · وصلت هدفك</>)
                  : (<>تقديرك <Num>{est}%</Num> · ينقصك <Num>{marksToTarget(marks as number[], prefs.target)}</Num> درجة في المجموع</>)}
            </span>
          </span>
          <span style={{ color: 'var(--icon-secondary)' }}><Icon name="chevron" size={18} /></span>
        </Link>

        {choice.stage === 12 && (
          <Link to="/qabool" className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', textDecoration: 'none', color: 'inherit' }}>
            <span style={{ color: 'var(--accent)' }}><Icon name="map" size={24} /></span>
            <span style={{ flex: 1, display: 'grid', gap: 2 }}>
              <span className="type-section">قبول: أين قُبل طلاب بمعدّلك؟</span>
              <span className="type-meta">حدود القبول في السنوات الماضية مع مصدر كل رقم، وخطوات التقديم. مجاني.</span>
            </span>
            <span style={{ color: 'var(--icon-secondary)' }}><Icon name="chevron" size={18} /></span>
          </Link>
        )}

        <ShareLinks />

        <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h2 className="type-section" style={{ margin: 0 }}>موادي</h2>
          <p className="type-meta" style={{ margin: 0 }}>الجاهزية من الحلول التي صحّحتها فقط. لا ترتيب بين الطلاب ولا مقارنة مع أحد.</p>
          {q.state === 'loading' && <SkeletonRows rows={4} />}
          {q.state === 'ready' && subjects.length === 0 && <EmptyState icon="book" title="لا مواد لهذا الصف بعد" />}
          {q.state === 'ready' && subjects.length > 0 && (
            <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
              {subjects.map((x) => <SubjectRow key={x.id} x={x} />)}
            </div>
          )}
        </section>

        {paperOn && (
          <Link to="/paper" className="btn btn-primary btn-block"><Icon name="book" size={20} /> ورقة الأسبوع: كاملة وبوقت الامتحان</Link>
        )}
        {mockOn && (
          <Link to="/mock" className="btn btn-secondary btn-block"><Icon name="clock" size={20} /> امتحان تجريبي بوقت</Link>
        )}
        <Footer />
      </div>
    </>
  );
}

function PlanRow({ t, done }: { t: DeviceTask; done: boolean }) {
  return (
    <li>
      <Link to={`/q/${t.questionId}`} className="list-row" style={{ alignItems: 'center', paddingInline: 0 }} aria-label={done ? 'منجز' : undefined}>
        <span aria-hidden style={{ flex: 'none', inlineSize: 24, blockSize: 24, borderRadius: 8, display: 'grid', placeItems: 'center', border: '2px solid', borderColor: done ? 'var(--success)' : 'var(--border-strong)', background: done ? 'var(--success)' : 'transparent', color: 'var(--bg-primary)' }}>
          {done && <Icon name="check" size={14} />}
        </span>
        <span style={{ flex: 1, minInlineSize: 0, display: 'grid', gap: 2, opacity: done ? 0.6 : 1 }}>
          <span className="type-meta">{t.kind === 'review' ? 'راجع خطأً سابقاً' : 'سؤال جديد'} · {t.subjectAr} · <Num>{t.minutes}</Num> دقيقة</span>
          <MathText src={firstLine(t.textMd)} className="type-body" />
        </span>
      </Link>
    </li>
  );
}

function SubjectRow({ x }: { x: CompanionSubject }) {
  const body = (
    <>
      <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'baseline' }}>
        <span className="type-body" style={{ flex: 1 }}>{x.nameAr}</span>
        {x.total > 0 ? <span className="type-meta num">{x.done} / {x.total}</span> : <span className="badge badge-neutral">{x.open ? 'نُحضّر أسئلتها' : 'قريباً'}</span>}
      </div>
      {x.total > 0 && <div className="progress"><i style={{ inlineSize: `${(x.done / x.total) * 100}%` }} /></div>}
      {x.total > 0 && (
        <span className="type-meta">{x.readiness !== null ? (<>جاهزيتك <Num>{x.readiness}%</Num></>) : 'ما صحّحت شيئاً منها بعد'}</span>
      )}
    </>
  );
  const style = { flexDirection: 'column' as const, alignItems: 'stretch', gap: 'var(--space-2)' };
  return x.total > 0
    ? <Link to={`/bank?exam=${x.id}`} className="list-row" style={style}>{body}</Link>
    : <div className="list-row" style={style}>{body}</div>;
}

export const useCompanion = (choice: StudyChoice | null) => {
  const now = useMemo(() => Date.now(), []);
  return useApi<CompanionData>(choice ? companionPath(choice, now) : null);
};
