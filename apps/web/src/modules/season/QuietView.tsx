// The quiet exam week (Z27): from a week before the first paper to the last one. No new subjects, no plan, no
// share or invite: today's or tomorrow's paper, a short review of that subject, the timetable, and the subjects
// saved on the phone for the hours the internet is cut. Everything here opens offline.
import { useEffect, useState } from 'react';
import { ROUND_AR, baghdadDay, stageAr, type SeasonPhase, type StudyChoice } from '@wizary/shared';
import { useModuleOn } from '../../lib/modules';
import { useApi } from '../../lib/api';
import { Icon } from '../../components/Icon';
import { Num } from '../../components/ui';
import { listPacks, onPacksChange, savePack } from '../paper/store';
import { theirSubjects, TaskRow, useSeasonList } from './SeasonHome';
import { useCalendar } from '../../lib/calendar';
import type { SeasonStore, useSeasonStore } from './store';
import { cutHours, dayLabel, whenLabel } from './format';

type Quiet = Extract<SeasonPhase, { kind: 'quiet' }>;

export function QuietView({ phase, choice, store, setStore }: { phase: Quiet; choice: StudyChoice; store: SeasonStore; setStore: ReturnType<typeof useSeasonStore>[1] }) {
  const now = Date.now();
  const today = baghdadDay(now);
  const w = phase.window;
  const cal = useCalendar();
  // Tonight's subject: the next paper (also on an exam day, once today's is done). Without a timetable, all of theirs.
  const mine = w.round > 1 ? [...new Set(phase.papers.map((p) => p.examSubjectId))] : theirSubjects(choice, cal);
  const focus = phase.next ? [phase.next.examSubjectId] : phase.papers.length ? [] : mine;
  const list = useSeasonList(`quiet:${focus.join(',')}`, choice, focus, 'quiet', store, setStore);
  const exams = useApi<{ exams: { id: string; nameAr: string }[] }>('/api/exams');
  // Offline, /api/exams knows only the saved subjects: keep every name on the phone while online.
  useEffect(() => {
    if (exams.state !== 'ready' || !navigator.onLine) return;
    const names = Object.fromEntries(exams.data.exams.filter((e) => e.id.startsWith(`g${choice.stage}-`)).map((e) => [e.id, e.nameAr]));
    if (JSON.stringify(names) !== JSON.stringify(store.names)) setStore((s) => ({ ...s, names }));
  }, [exams.state]); // eslint-disable-line react-hooks/exhaustive-deps
  const nameOf = (id: string) => store.names[id] ?? exams.data?.exams.find((e) => e.id === id)?.nameAr ?? list.subjects.find((s) => s.id === id)?.nameAr ?? packName(id) ?? 'المادة';

  return (
    <>
      <p className="type-label" style={{ margin: 0 }}>{stageAr(choice.stage, choice.branch)} · {ROUND_AR[w.round]}</p>

      <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="badge badge-neutral">أيام الامتحانات · وضع هادئ</span>
          {!w.confirmed && <span className="badge badge-sample">موعد تقديري</span>}
        </div>
        {phase.today ? (
          <>
            <h1 className="type-title" style={{ margin: 0 }}>اليوم امتحان {nameOf(phase.today.examSubjectId)}. بالتوفيق.</h1>
            <p className="type-body" style={{ margin: 0 }}>لا شيء عليك هنا قبل الامتحان. بعد أن تخرج لا تعد إلى الورقة: ارتح، ثم {phase.next ? <>جهّز {nameOf(phase.next.examSubjectId)}.</> : 'هذه آخر ورقة لك.'}</p>
          </>
        ) : phase.next ? (
          <>
            <span className="type-label">امتحانك القادم</span>
            <h1 className="type-title" style={{ margin: 0 }}>{nameOf(phase.next.examSubjectId)}</h1>
            <span className="type-body">{dayLabel(phase.next.day)} · {whenLabel(phase.next.day, now)}</span>
          </>
        ) : phase.papers.length ? (
          <h1 className="type-title" style={{ margin: 0 }}>انتهت أوراقك في هذا الدور. أحسنت.</h1>
        ) : (
          <>
            <h1 className="type-title" style={{ margin: 0 }}>{phase.daysToStart > 0 ? <>يبدأ {ROUND_AR[w.round]} {whenLabel(w.startsOn, now)}</> : <>{ROUND_AR[w.round]} جارٍ الآن</>}</h1>
            <span className="type-body">من {dayLabel(w.startsOn)} إلى {dayLabel(w.endsOn)}</span>
            <span className="type-meta">جدول المواد لم يُضَف بعد. نضيفه حين تعلنه الوزارة.</span>
          </>
        )}
      </section>

      {focus.length > 0 && (
        <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h2 className="type-section" style={{ margin: 0 }}>{phase.next ? <>مراجعة الليلة: {nameOf(phase.next.examSubjectId)}</> : 'مراجعة الليلة'}</h2>
          <p className="type-meta" style={{ margin: 0 }}>لا مواد جديدة في هذه الأيام. راجع ما أخطأت فيه سابقاً، ثلاثة أسئلة تكفي، ثم نم مبكراً.</p>
          {list.tasks === null && list.state === 'loading' && <div className="skeleton" style={{ blockSize: 64 }} />}
          {list.tasks === null && list.state === 'error' && <p className="type-meta" style={{ margin: 0 }}>لا اتصال الآن. أسئلة المادة محفوظة في البنك على جهازك إن حفظتها.</p>}
          {list.tasks && list.tasks.length === 0 && <p className="type-body" style={{ margin: 0 }}>لا أخطاء تنتظرك في هذه المادة. اقرأ ملخّصك وارتح.</p>}
          {list.tasks && list.tasks.length > 0 && (
            <ol className="divided" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {list.tasks.map((t) => <TaskRow key={t.questionId} t={t} done={list.done.has(t.questionId)} />)}
            </ol>
          )}
        </section>
      )}

      <OfflineNote subjects={phase.papers.length ? [...new Set(phase.papers.filter((p) => p.day >= today).map((p) => p.examSubjectId))] : mine} cut={cutHours(w)} />

      {phase.papers.length > 0 && (
        <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h2 className="type-section" style={{ margin: 0 }}>جدول أوراقك</h2>
          <div className="card divided" style={{ padding: 0 }}>
            {phase.papers.map((p) => (
              <div key={p.examSubjectId} className="list-row" style={{ alignItems: 'center', opacity: p.day < today ? 0.55 : 1 }}>
                <span style={{ flex: 1 }} className="type-body">{nameOf(p.examSubjectId)}</span>
                <span className="type-meta">{dayLabel(p.day)}</span>
                {p.day < today && <span style={{ color: 'var(--success)' }} aria-label="انتهت"><Icon name="check" size={18} /></span>}
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

const packName = (id: string) => listPacks().find((p) => p.exam === id)?.nameAr ?? null;

/** The subjects still to sit, saved on the phone by themselves while online, for the hours the internet is cut. */
function OfflineNote({ subjects, cut }: { subjects: string[]; cut: { from: string; to: string } | null }) {
  const paperOn = useModuleOn('weekly_paper');
  const [, bump] = useState(0);
  useEffect(() => onPacksChange(() => bump((n) => n + 1)), []);
  const key = subjects.join(',');
  useEffect(() => {
    if (!paperOn || !navigator.onLine) return;
    // Quiet: a subject with no questions (404) or a failed download just stays unsaved.
    void (async () => {
      for (const id of subjects) if (!listPacks().some((p) => p.exam === id)) await savePack(id).catch(() => undefined);
    })();
  }, [paperOn, key]); // eslint-disable-line react-hooks/exhaustive-deps
  const saved = listPacks().filter((p) => subjects.includes(p.exam));
  return (
    <section className="card tint" style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <h2 className="type-section" style={{ margin: 0, display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}><Icon name="clock" size={20} /> وقت قطع الإنترنت</h2>
      <p className="type-body" style={{ margin: 0 }}>
        {cut ? <>يُقطع الإنترنت صباح أيام الامتحانات، عادةً من الساعة <Num>{cut.from}</Num> إلى <Num>{cut.to}</Num>.</> : 'قد يُقطع الإنترنت صباح أيام الامتحانات.'} هذه الشاشة تفتح بدون نت.
      </p>
      {paperOn && (saved.length > 0
        ? <p className="type-meta" style={{ margin: 0 }}>محفوظة على جهازك مع حلولها: {saved.map((p) => p.nameAr).join('، ')}.</p>
        : <p className="type-meta" style={{ margin: 0 }}>نحفظ أسئلة موادك على جهازك بنفسنا حين يتوفر الإنترنت.</p>)}
    </section>
  );
}
