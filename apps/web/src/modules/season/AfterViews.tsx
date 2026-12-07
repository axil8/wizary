// After a round (Z27): waiting for the results, results day, done, and the next round's track that opens by itself
// for a student with subjects to sit again. Marks are typed on /season/results and stay on the phone.
import { ROUND_AR, average, stageAr, type SeasonPhase, type StudyChoice } from '@wizary/shared';
import { Link } from '../../lib/router';
import { Icon } from '../../components/Icon';
import { Num } from '../../components/ui';
import type { SeasonStore, useSeasonStore } from './store';
import { TaskRow, useSeasonList } from './SeasonHome';
import { dayLabel, whenLabel } from './format';

type Of<K extends SeasonPhase['kind']> = Extract<SeasonPhase, { kind: K }>;

const Head = ({ choice, line }: { choice: StudyChoice; line: string }) => (
  <p className="type-label" style={{ margin: 0 }}>{stageAr(choice.stage, choice.branch)} · {line}</p>
);

/** Grade 12 only: where students with this average were admitted (the قبول module hides the link when off). */
const QaboolLink = ({ choice }: { choice: StudyChoice }) =>
  choice.stage === 12 ? (
    <Link to="/qabool" className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', textDecoration: 'none', color: 'inherit' }}>
      <span style={{ color: 'var(--accent)' }}><Icon name="map" size={24} /></span>
      <span style={{ flex: 1, display: 'grid', gap: 2 }}>
        <span className="type-section">قبول: أين قُبل طلاب بمعدّلك؟</span>
        <span className="type-meta">حدود القبول في السنوات الماضية مع مصدر كل رقم، وخطوات التقديم.</span>
      </span>
      <span style={{ color: 'var(--icon-secondary)' }}><Icon name="chevron" size={18} /></span>
    </Link>
  ) : null;

export function WaitingView({ phase, choice }: { phase: Of<'waiting'>; choice: StudyChoice }) {
  const w = phase.window;
  return (
    <>
      <Head choice={choice} line={ROUND_AR[w.round]} />
      <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <h1 className="type-title" style={{ margin: 0 }}>انتهى {ROUND_AR[w.round]}. وصلت إلى النهاية.</h1>
        {w.resultsOn ? (
          <span className="type-body">النتائج نحو {dayLabel(w.resultsOn)} · {whenLabel(w.resultsOn, Date.now())}{w.confirmed ? '' : ' (موعد غير مؤكد)'}</span>
        ) : (
          <span className="type-body">لم يُعلن موعد النتائج بعد.</span>
        )}
        <p className="type-meta" style={{ margin: 0 }}>لا خطة ولا أسئلة في هذه الأيام. حين تظهر النتائج نساعدك في الخطوة التالية.</p>
      </section>
      <QaboolLink choice={choice} />
      <Link to="/bank" className="btn btn-secondary btn-block"><Icon name="book" size={20} /> تريد أن تراجع شيئاً؟ البنك مفتوح</Link>
    </>
  );
}

export function ResultsView({ phase }: { phase: Of<'results'> }) {
  const w = phase.window;
  return (
    <>
      <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <h1 className="type-title" style={{ margin: 0 }}>نتائج {ROUND_AR[w.round]}</h1>
        <p className="type-body" style={{ margin: 0 }}>اكتب درجاتك كما في نتيجتك، ونرتّب لك ما بعدها: المعدّل، والمواد التي تدخل بها {phase.next ? ROUND_AR[phase.next.round] : 'الدور التالي'} إن وُجدت.</p>
        <Link to="/season/results" className="btn btn-primary btn-block">أدخل درجاتي</Link>
        {w.resultsUrl && (
          <a href={w.resultsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-block">افتح موقع النتائج</a>
        )}
        <span className="type-meta">درجاتك تبقى على جهازك ولا تُرسل لأحد.</span>
      </section>
      {phase.next && (
        <section className="card" style={{ display: 'grid', gap: 'var(--space-1)' }}>
          <span className="type-label">{ROUND_AR[phase.next.round]}{phase.next.confirmed ? '' : ' (موعد تقديري)'}</span>
          <span className="type-body">من {dayLabel(phase.next.startsOn)} إلى {dayLabel(phase.next.endsOn)}</span>
        </section>
      )}
    </>
  );
}

export function PassedView({ phase, choice }: { phase: Of<'passed'>; choice: StudyChoice }) {
  const marks = Object.values(phase.result.marks);
  return (
    <>
      <Head choice={choice} line={ROUND_AR[phase.window.round]} />
      <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <h1 className="type-title" style={{ margin: 0 }}>مبروك. لا مادة عليك في الدور التالي.</h1>
        {marks.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-2)' }}>
            <span className="type-label">معدّلك من درجاتك</span>
            <span className="tally" style={{ fontSize: 'var(--text-32)' }}><span className="num">{average(marks).toFixed(2)}</span><small>%</small></span>
          </div>
        )}
        <Link to="/season/results" style={{ color: 'var(--accent)' }} className="type-label">غيّر درجاتي</Link>
      </section>
      <QaboolLink choice={choice} />
    </>
  );
}

export function RetakeView({ phase, choice, store, setStore }: { phase: Of<'retake'>; choice: StudyChoice; store: SeasonStore; setStore: ReturnType<typeof useSeasonStore>[1] }) {
  const list = useSeasonList('retake', choice, phase.subjects, 'retake', store, setStore);
  const round = phase.next?.round ?? ((phase.from.round + 1) as 2 | 3 | 4);
  const doneCount = list.tasks ? list.tasks.filter((t) => list.done.has(t.questionId)).length : 0;
  return (
    <>
      <Head choice={choice} line={`مسار ${ROUND_AR[round]}`} />
      <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <span className="type-label">باقي على {ROUND_AR[round]}{phase.next && !phase.next.confirmed ? ' نحو' : ''}</span>
        {phase.next && phase.daysToStart !== null ? (
          <>
            <span className="tally" style={{ fontSize: 'var(--text-32)' }}><Num>{phase.daysToStart}</Num> {phase.daysToStart <= 10 ? 'أيام' : 'يوماً'}</span>
            <span className="type-meta">يبدأ {dayLabel(phase.next.startsOn)}{phase.next.confirmed ? '' : ' (موعد تقديري)'}</span>
          </>
        ) : (
          <span className="type-body">لم يُعلن موعده بعد. نحدّث العدّ عند الإعلان.</span>
        )}
        <p className="type-body" style={{ margin: 0 }}>مواد هذا الدور فقط: {list.subjects.length ? list.subjects.map((s) => s.nameAr).join('، ') : <Num>{phase.subjects.length}</Num>}. وقت كافٍ لتعود أقوى.</p>
      </section>

      <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-2)' }}>
          <h2 className="type-section" style={{ margin: 0, flex: 1 }}>خطة اليوم</h2>
          {list.tasks && list.tasks.length > 0 && <span className="type-meta num">{doneCount} / {list.tasks.length}</span>}
        </div>
        {list.tasks === null && list.state !== 'error' && <div className="skeleton" style={{ blockSize: 96 }} />}
        {list.tasks === null && list.state === 'error' && <p className="type-meta" style={{ margin: 0 }}>لا اتصال الآن. نرتّب خطة اليوم حين يعود الإنترنت.</p>}
        {list.tasks && list.tasks.length === 0 && <p className="type-body" style={{ margin: 0 }}>لا أسئلة جديدة لهذه المواد الآن. أخطاؤك ترجع لك في موعدها.</p>}
        {list.tasks && list.tasks.length > 0 && (
          <ol className="divided" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {list.tasks.map((t) => <TaskRow key={t.questionId} t={t} done={list.done.has(t.questionId)} />)}
          </ol>
        )}
        <span className="type-meta">إن فاتك يوم فلا شيء يضيع: خطة الغد تبدأ من حيث أنت.</span>
      </section>

      {list.subjects.length > 0 && (
        <div className="card divided" style={{ padding: 0 }}>
          {list.subjects.map((s) => (
            <Link key={s.id} to={`/bank?exam=${s.id}`} className="list-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 'var(--space-2)' }}>
              <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'baseline' }}>
                <span className="type-body" style={{ flex: 1 }}>{s.nameAr}</span>
                {s.total > 0 && <span className="type-meta num">{s.done} / {s.total}</span>}
              </div>
              {s.total > 0 && <div className="progress"><i style={{ inlineSize: `${(s.done / s.total) * 100}%` }} /></div>}
            </Link>
          ))}
        </div>
      )}
      <Link to="/season/results" className="btn btn-ghost" style={{ justifySelf: 'start' }}>غيّر درجاتي أو موادي</Link>
    </>
  );
}
