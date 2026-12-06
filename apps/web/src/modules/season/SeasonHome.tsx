// Exam season mode (Z27): what /home shows when the `exam_season` module is on and the calendar says the student
// is in a quiet exam week, waiting for results, on results day, done, or on the next round's track. The rest of
// the year it renders nothing and the usual home (companion or progress) takes over.
import { useEffect, type ReactNode } from 'react';
import { baghdadDay, baghdadDayStart, buildPlan, seasonPhase, type ExamCalendar, type QuestionSummary, type SeasonPhase, type StudyChoice } from '@wizary/shared';
import { useApi } from '../../lib/api';
import { useCalendar } from '../../lib/calendar';
import { readChoice } from '../../lib/study';
import { readPrefs } from '../../lib/companion';
import { Link } from '../../lib/router';
import { Icon } from '../../components/Icon';
import { MathText } from '../../components/Math';
import { AppBar, Footer, Num } from '../../components/ui';
import { S } from '../../lib/strings';
import { useSeasonStore, type SeasonStore, type SeasonTask } from './store';
import { QuietView } from './QuietView';
import { PassedView, ResultsView, RetakeView, WaitingView } from './AfterViews';

interface SubjectRow { id: string; nameAr: string; open: boolean; total: number; done: number; readiness: number | null; lastAt: number | null; next: QuestionSummary[] }
export interface SeasonData { subjects: SubjectRow[]; due: QuestionSummary[]; doneSince: string[] }

/** The student's exam subjects: the ones they picked, else every subject of their stage and branch in the calendar. */
export function theirSubjects(choice: StudyChoice, cal: ExamCalendar | null): string[] {
  if (choice.subjects.length) return choice.subjects;
  const prefix = `g${choice.stage}-`;
  return [...new Set((cal?.sittings ?? []).map((s) => s.examSubjectId).filter((id) => id.startsWith(prefix)))];
}

/** The phase for this phone now, or 'none' (also with no grade picked or no calendar read yet). */
export function useSeasonPhase(): { phase: SeasonPhase; choice: StudyChoice | null; store: SeasonStore; setStore: ReturnType<typeof useSeasonStore>[1] } {
  const cal = useCalendar();
  const [store, setStore] = useSeasonStore();
  const choice = readChoice();
  const phase: SeasonPhase = !choice || !cal ? { kind: 'none' } : seasonPhase({ calendar: cal, stage: choice.stage, subjects: theirSubjects(choice, cal), results: store.results, now: Date.now() });
  return { phase, choice, store, setStore };
}

/**
 * A list for one season screen, made once per Baghdad day from the season read and kept on the phone, so it opens
 * the same with the internet cut. `kind` 'quiet' = review only (due mistakes, then the subject's next questions,
 * at most 3); 'retake' = the companion's plan over the subjects to sit again.
 */
export function useSeasonList(key: string, choice: StudyChoice, exams: string[], kind: 'quiet' | 'retake', store: SeasonStore, setStore: ReturnType<typeof useSeasonStore>[1]) {
  const now = Date.now();
  const today = baghdadDay(now);
  const path = exams.length ? `/api/season/subjects?stage=${choice.stage}&branch=${choice.branch}&since=${baghdadDayStart(now)}&exams=${exams.join(',')}` : null;
  const q = useApi<SeasonData>(path);
  const kept = store.lists[key];
  const fresh = !kept || kept.day !== today;
  useEffect(() => {
    if (q.state !== 'ready' || !fresh) return;
    const name = new Map(q.data.subjects.map((s) => [s.id, s.nameAr]));
    const info = new Map([...q.data.due, ...q.data.subjects.flatMap((s) => s.next)].map((x) => [x.id, x]));
    const tasks = kind === 'quiet'
      ? [...q.data.due.map((d) => ({ kind: 'review' as const, id: d.id, examSubjectId: d.examSubjectId, marks: d.marks })), ...q.data.subjects.flatMap((s) => s.next.map((n) => ({ kind: 'new' as const, id: n.id, examSubjectId: s.id, marks: n.marks })))]
          .slice(0, 3).map((t) => ({ kind: t.kind, questionId: t.id, examSubjectId: t.examSubjectId, minutes: 0 }))
      : buildPlan({
          subjects: q.data.subjects.filter((s) => s.open).map((s) => ({ id: s.id, readiness: s.readiness, lastAt: s.lastAt, expected: null, next: s.next.map((n) => ({ id: n.id, marks: n.marks })) })),
          due: q.data.due.map((d) => ({ id: d.id, examSubjectId: d.examSubjectId, marks: d.marks })),
          minutes: readPrefs().minutes,
          now,
        });
    const rows: SeasonTask[] = tasks.map((t) => ({ ...t, textMd: info.get(t.questionId)?.textMd ?? '', marks: info.get(t.questionId)?.marks ?? 0, subjectAr: name.get(t.examSubjectId) ?? '' }));
    setStore((s) => ({ ...s, lists: { ...s.lists, [key]: { day: today, tasks: rows } } }));
  }, [q.state, fresh, key]); // eslint-disable-line react-hooks/exhaustive-deps
  return {
    tasks: kept && kept.day === today ? kept.tasks : kept?.tasks ?? null,
    done: new Set(q.state === 'ready' ? q.data.doneSince : []),
    subjects: q.state === 'ready' ? q.data.subjects : [],
    state: q.state,
  };
}

const firstLine = (md: string) => (md.length > 80 ? md.slice(0, md.lastIndexOf(' ', 80)) + '…' : md);

export function TaskRow({ t, done }: { t: SeasonTask; done: boolean }) {
  return (
    <li>
      <Link to={`/q/${t.questionId}`} className="list-row" style={{ alignItems: 'center', paddingInline: 0 }} aria-label={done ? 'منجز' : undefined}>
        <span aria-hidden style={{ flex: 'none', inlineSize: 24, blockSize: 24, borderRadius: 8, display: 'grid', placeItems: 'center', border: '2px solid', borderColor: done ? 'var(--success)' : 'var(--border-strong)', background: done ? 'var(--success)' : 'transparent', color: 'var(--bg-primary)' }}>
          {done && <Icon name="check" size={14} />}
        </span>
        <span style={{ flex: 1, minInlineSize: 0, display: 'grid', gap: 2, opacity: done ? 0.6 : 1 }}>
          <span className="type-meta">{t.kind === 'review' ? 'راجع خطأً سابقاً' : 'سؤال'} · {t.subjectAr}{t.minutes > 0 && (<> · <Num>{t.minutes}</Num> دقيقة</>)}</span>
          <MathText src={firstLine(t.textMd)} className="type-body" />
        </span>
      </Link>
    </li>
  );
}

/** The season screen for /home, or `fallback` (the usual home) the rest of the year. */
export function SeasonHome({ fallback }: { fallback: ReactNode }) {
  const { phase, choice, store, setStore } = useSeasonPhase();
  if (phase.kind === 'none' || !choice) return <>{fallback}</>;
  return (
    <>
      <AppBar title={S.appName} end={<Link to="/settings" className="icon-btn" aria-label="الإعدادات"><Icon name="settings" /></Link>} />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {phase.kind === 'quiet' && <QuietView phase={phase} choice={choice} store={store} setStore={setStore} />}
        {phase.kind === 'waiting' && <WaitingView phase={phase} choice={choice} />}
        {phase.kind === 'results' && <ResultsView phase={phase} />}
        {phase.kind === 'passed' && <PassedView phase={phase} choice={choice} />}
        {phase.kind === 'retake' && <RetakeView phase={phase} choice={choice} store={store} setStore={setStore} />}
        <Footer />
      </div>
    </>
  );
}
