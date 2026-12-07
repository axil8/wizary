// The welcome flow (/start): one question per screen. Which year (every switched-on grade 1-12, Z23), which
// branch (grades with two tracks), which subjects. The answer stays on this device (lib/study.ts); no name, school or phone is ever asked.
import { useMemo, useState } from 'react';
import { FALLBACK_GRADES, defaultBand, gradeLabel, gradeNote, hasContent, sortGrades, stageAr, subjectsFor, type Branch, type CatalogResponse, type GradeInfo, type Stage } from '@wizary/shared';
import { setBand } from '../lib/band';
import { api, useApi } from '../lib/api';
import { Link, navigate } from '../lib/router';
import { useModuleOn } from '../lib/modules';
import { S } from '../lib/strings';
import { readChoice, saveChoice } from '../lib/study';
import { ErrorState, Footer, Num, Questions, SkeletonRows } from '../components/ui';
import { Icon } from '../components/Icon';

type Step = 'stage' | 'branch' | 'subjects';

export function Welcome() {
  const saved = readChoice();
  const [stage, setStage] = useState<Stage | null>(saved?.stage ?? null);
  const [branch, setBranch] = useState<Branch | null>(saved?.branch ?? null);
  const [step, setStep] = useState<Step>('stage');
  const catalog = useApi<CatalogResponse>('/api/catalog');
  // Only switched-on grades are offered. Until the catalogue answers, today's three ministerial years.
  const grades = useMemo(() => sortGrades((catalog.data?.grades ?? FALLBACK_GRADES).filter((g) => g.live)), [catalog.data]);
  const grade = grades.find((g) => g.stage === stage) ?? null;
  const twoBranches = (grade?.branches.length ?? 0) > 1;
  const total = twoBranches ? 3 : 2;
  const index = step === 'stage' ? 1 : step === 'branch' ? 2 : total;

  const pickStage = (g: GradeInfo) => {
    setStage(g.stage);
    setBand(g.band); // Z23: type size and wording follow the grade from the next screen on
    if (g.branches.length > 1) {
      if (branch === null || !g.branches.includes(branch)) setBranch(null);
      setStep('branch');
    } else {
      setBranch('general');
      setStep('subjects');
    }
  };
  const pickBranch = (b: Branch) => {
    setBranch(b);
    setStep('subjects');
  };
  const back = () => setStep(step === 'subjects' && twoBranches ? 'branch' : 'stage');

  return (
    <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-6)', paddingBlockStart: 'var(--space-8)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', minBlockSize: 44 }}>
        {step !== 'stage' ? (
          <button className="icon-btn" onClick={back} aria-label={S.back}><Icon name="back" /></button>
        ) : (
          <span className="type-section" style={{ color: 'var(--accent)' }}>{S.appName}</span>
        )}
        <span className="type-meta" style={{ marginInlineStart: 'auto' }} aria-label={`الخطوة ${index} من ${total}`}>
          <Num>{index} / {total}</Num>
        </span>
      </div>

      {step === 'stage' && (
        <Question title="بأي صف أنت؟" body="نرتّب لك الأسئلة على امتحانك. لا نطلب اسماً ولا رقم هاتف.">
          {grades.filter((g) => g.ministerial).map((g) => (
            <Option key={g.stage} title={gradeLabel(g.stage)} body={gradeNote(g)} selected={stage === g.stage} onClick={() => pickStage(g)} />
          ))}
          {grades.some((g) => !g.ministerial) && <h2 className="type-label" style={{ margin: 'var(--space-2) 0 0' }}>صفوف أخرى</h2>}
          {grades.filter((g) => !g.ministerial).map((g) => (
            <Option key={g.stage} title={gradeLabel(g.stage)} body={gradeNote(g)} selected={stage === g.stage} onClick={() => pickStage(g)} />
          ))}
        </Question>
      )}

      {step === 'branch' && (
        <Question title="أي فرع؟" body={`${stage ? gradeLabel(stage) : ''} فرعان: العلمي والأدبي.`}>
          {(grade?.branches ?? []).map((b) => (
            <Option key={b} title={stageAr(stage!, b)} selected={branch === b} onClick={() => pickBranch(b)} />
          ))}
        </Question>
      )}

      {step === 'subjects' && stage && branch && (
        <Subjects stage={stage} branch={branch} band={grade?.band ?? defaultBand(stage)} catalog={catalog} initial={saved?.stage === stage && saved.branch === branch ? saved.subjects : null} />
      )}

      <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <Link to="/pin" className="btn btn-ghost btn-block"><Icon name="key" /> {S.enterPin}</Link>
        <Footer />
      </div>
    </div>
  );
}

function Question({ title, body, children }: { title: string; body?: string; children: React.ReactNode }) {
  return (
    <section style={{ display: 'grid', gap: 'var(--space-4)' }}>
      <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <h1 className="type-display" style={{ margin: 0 }}>{title}</h1>
        {body && <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}>{body}</p>}
      </div>
      <div className="options" style={{ display: 'grid', gap: 'var(--space-2)' }}>{children}</div>
    </section>
  );
}

function Option({ title, body, selected, onClick }: { title: string; body?: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      className="card"
      onClick={onClick}
      aria-pressed={selected}
      style={{
        display: 'flex', alignItems: 'center', gap: 'var(--space-3)', minBlockSize: 64, font: 'inherit', color: 'inherit',
        textAlign: 'start', cursor: 'pointer', borderColor: selected ? 'var(--accent)' : undefined,
      }}
    >
      <span className="opt-tile" aria-hidden="true"><Icon name="book" size={20} /></span>
      <span style={{ flex: 1, display: 'grid', gap: 2 }}>
        <span className="type-section">{title}</span>
        {body && <span className="type-label">{body}</span>}
      </span>
      <span style={{ color: 'var(--icon-secondary)', display: 'grid' }}><Icon name="chevron" size={18} /></span>
    </button>
  );
}

/** What a subject has today, in words (never colour alone). */
function status(e: CatalogResponse['subjects'][number]): { text: React.ReactNode; tone: 'ok' | 'sample' | 'neutral' } {
  if (e.approved > 0) return { text: <>جاهزة · <Questions n={e.approved} /></>, tone: 'ok' };
  if (e.samples > 0) return { text: 'أسئلة تجريبية', tone: 'sample' };
  return { text: 'قيد التحضير', tone: 'neutral' };
}

function Subjects({ stage, branch, band, catalog, initial }: {
  stage: Stage; branch: Branch; band: GradeInfo['band']; catalog: ReturnType<typeof useApi<CatalogResponse>>; initial: string[] | null;
}) {
  const list = useMemo(() => (catalog.data ? subjectsFor(catalog.data.subjects, stage, branch) : []), [catalog.data, stage, branch]);
  // Default: what was picked before, else every subject that has questions today.
  const [picked, setPicked] = useState<Set<string> | null>(initial ? new Set(initial) : null);
  const chosen = picked ?? new Set(list.filter(hasContent).map((e) => e.id));
  const toggle = (id: string) => {
    const next = new Set(chosen);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setPicked(next);
  };
  const allOn = list.length > 0 && list.every((e) => chosen.has(e.id));
  const learnOn = useModuleOn('learn');
  const start = async () => {
    const subjects = list.filter((e) => chosen.has(e.id));
    saveChoice({ stage, branch, subjects: subjects.map((e) => e.id) });
    setBand(band);
    const first = subjects.find((e) => e.live && hasContent(e));
    // Z29: with `learn` on, the first stop is the first chosen subject that has lessons. A grade with no lessons
    // yet (grade 6 today) goes to its questions as before, never to an empty lessons screen.
    if (learnOn) {
      const withLessons = await api<{ subjects: { id: string }[] }>('/api/learn').then((r) => new Set(r.subjects.map((s) => s.id)), () => new Set<string>());
      const lessonFirst = subjects.find((e) => e.live && withLessons.has(e.id));
      if (lessonFirst) return navigate(`/learn/s/${lessonFirst.id}`);
    }
    navigate(first ? `/bank?exam=${first.id}` : '/home');
  };

  return (
    <section style={{ display: 'grid', gap: 'var(--space-4)' }}>
      <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <h1 className="type-display" style={{ margin: 0 }}>أي مواد تريد؟</h1>
        <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}>
          مواد {stageAr(stage, branch)}. التصحيح الذاتي مجاني لكل مادة جاهزة. المواد قيد التحضير تظهر لك حين تجهز.
        </p>
      </div>
      {catalog.state === 'loading' && <SkeletonRows rows={5} />}
      {catalog.state === 'error' && <ErrorState error={catalog.error} onRetry={catalog.reload} />}
      {catalog.state === 'ready' && list.length === 0 && (
        <p className="type-body card" style={{ margin: 0 }}>لا توجد مواد لهذا الصف بعد. ارجع واختر صفاً آخر.</p>
      )}
      {catalog.state === 'ready' && list.length > 0 && (
        <>
          <button className="btn btn-ghost" style={{ justifySelf: 'start', paddingInline: 0 }}
            onClick={() => setPicked(allOn ? new Set() : new Set(list.map((e) => e.id)))}>
            {allOn ? 'ألغِ الكل' : 'اختر الكل'}
          </button>
          <div className="card divided" style={{ padding: 0, overflow: 'hidden' }} role="group" aria-label="المواد">
            {list.map((e) => {
              const st = status(e);
              const on = chosen.has(e.id);
              return (
                <label key={e.id} className="list-row" style={{ alignItems: 'center', cursor: 'pointer' }}>
                  <input type="checkbox" checked={on} onChange={() => toggle(e.id)} style={{ inlineSize: 22, blockSize: 22, accentColor: 'var(--accent)', flex: 'none' }} />
                  <span className="type-body" style={{ flex: 1 }}>{e.nameAr}</span>
                  <span className={`badge ${st.tone === 'ok' ? 'badge-ok' : st.tone === 'sample' ? 'badge-sample' : 'badge-neutral'}`}>{st.text}</span>
                </label>
              );
            })}
          </div>
          <button className="btn btn-primary btn-block" disabled={chosen.size === 0} onClick={start}>
            {chosen.size === 0 ? 'اختر مادة واحدة على الأقل' : 'ابدأ التدريب'}
          </button>
        </>
      )}
    </section>
  );
}

/** Settings row: what the student picked, with a way back into the flow. */
export function StudyChoiceRow() {
  const c = readChoice();
  return (
    <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <h2 className="type-label" style={{ margin: 0 }}>صفّك وموادك</h2>
      <Link to="/start" className="card list-row" style={{ alignItems: 'center', padding: 'var(--space-3) var(--space-4)' }}>
        <span className="type-body" style={{ flex: 1 }}>
          {c ? <>{stageAr(c.stage, c.branch)} · <Num>{c.subjects.length}</Num> مادة</> : 'لم تختر صفك بعد'}
        </span>
        <span className="type-label" style={{ color: 'var(--accent)' }}>{c ? 'غيّر' : 'اختر'}</span>
      </Link>
    </section>
  );
}
