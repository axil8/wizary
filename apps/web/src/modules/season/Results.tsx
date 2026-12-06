// The results flow (Z27, /season/results): the student types the marks from their result, sees the average, and
// picks the subjects they sit in the next round (those under 50 are ticked for them). Kept on the phone only.
import { useMemo, useState } from 'react';
import { PASS_MARK, ROUND_AR, average, baghdadDay, failedSubjects, resultKey, type ExamWindow, type StudyChoice } from '@wizary/shared';
import { useApi } from '../../lib/api';
import { useCalendar } from '../../lib/calendar';
import { navigate, Link } from '../../lib/router';
import { readChoice } from '../../lib/study';
import { AppBar, EmptyState, ErrorState, Footer, Num, SkeletonRows } from '../../components/ui';
import { useSeasonStore, writeSeason } from './store';

/** The round whose results are out most recently for this grade (and that the student sat). */
function latestRound(windows: ExamWindow[], choice: StudyChoice, today: string, sat: (w: ExamWindow) => boolean): ExamWindow | null {
  return windows
    .filter((w) => w.stage === choice.stage && w.resultsOn !== null && w.resultsOn <= today && sat(w))
    .sort((a, b) => b.resultsOn!.localeCompare(a.resultsOn!))[0] ?? null;
}

export function SeasonResults() {
  const choice = readChoice();
  const cal = useCalendar();
  const [store, setStore] = useSeasonStore();
  const exams = useApi<{ exams: { id: string; stage: number; branch: string; nameAr: string }[] }>('/api/exams');
  const today = baghdadDay(Date.now());
  // Round 1 is everyone's; a later round only for those who carried subjects into it.
  const sat = (w: ExamWindow) => w.round === 1 || (store.results[resultKey({ year: w.year, round: (w.round - 1) as 1 })]?.retake.length ?? 0) > 0;
  const w = cal && choice ? latestRound(cal.windows, choice, today, sat) : null;
  const key = w ? resultKey(w) : '';
  const prevRetake = w && w.round > 1 ? store.results[resultKey({ year: w.year, round: (w.round - 1) as 1 })]?.retake ?? [] : null;
  const subjects = useMemo(
    () => (exams.data?.exams ?? []).filter((e) => choice && e.stage === choice.stage && e.branch === choice.branch && (!prevRetake || prevRetake.includes(e.id))),
    [exams.data, choice?.stage, choice?.branch, prevRetake?.join(',')], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const saved = store.results[key];
  const [marks, setMarks] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(saved?.marks ?? {}).map(([k, v]) => [k, String(v)])));
  const [retake, setRetake] = useState<Set<string> | null>(saved ? new Set(saved.retake) : null);

  const parsed: Record<string, number> = {};
  for (const [k, v] of Object.entries(marks)) {
    const n = Number(v);
    if (v.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= 100) parsed[k] = Math.round(n);
  }
  const allIn = subjects.length > 0 && subjects.every((s) => s.id in parsed);
  const chosen = retake ?? new Set(failedSubjects(parsed));
  const bad = Object.entries(marks).some(([, v]) => v.trim() !== '' && !(Number(v) >= 0 && Number(v) <= 100));

  const save = () => {
    const next = { ...store, results: { ...store.results, [key]: { marks: parsed, retake: subjects.filter((x) => chosen.has(x.id)).map((x) => x.id) } } };
    writeSeason(next);
    setStore(() => next);
    navigate('/home');
  };

  return (
    <>
      <AppBar title="درجاتي" back="/home" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {!choice && <EmptyState icon="book" title="اختر صفّك أولاً" action={<Link to="/start" className="btn btn-primary btn-block">اختر صفّك</Link>} />}
        {choice && cal && !w && <EmptyState icon="clock" title="لم تظهر نتائج بعد" body="حين يأتي موعد النتائج تفتح هذه الصفحة لتكتب درجاتك." />}
        {choice && w && exams.state === 'loading' && <SkeletonRows rows={5} />}
        {choice && w && exams.state === 'error' && <ErrorState error={exams.error} onRetry={exams.reload} />}
        {choice && w && exams.state === 'ready' && (
          <>
            <p className="type-body" style={{ margin: 0 }}>اكتب درجة كل مادة من نتيجة {ROUND_AR[w.round]}، من <Num>0</Num> إلى <Num>100</Num>.</p>
            <section className="card divided" style={{ padding: 0 }}>
              {subjects.map((s) => {
                const m = parsed[s.id];
                return (
                  <div key={s.id} className="list-row" style={{ alignItems: 'center', gap: 'var(--space-3)' }}>
                    <label htmlFor={`r-${s.id}`} className="type-body" style={{ flex: 1 }}>{s.nameAr}</label>
                    {m !== undefined && (
                      <label className="type-meta" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)', minBlockSize: 44 }}>
                        <input type="checkbox" checked={chosen.has(s.id)} onChange={(e) => { const n = new Set(chosen); if (e.target.checked) n.add(s.id); else n.delete(s.id); setRetake(n); }} style={{ inlineSize: 20, blockSize: 20, accentColor: 'var(--accent)' }} />
                        أدخلها الدور التالي
                      </label>
                    )}
                    <input id={`r-${s.id}`} className="input num" dir="ltr" inputMode="numeric" maxLength={3} style={{ inlineSize: 72, textAlign: 'center' }} value={marks[s.id] ?? ''}
                      onChange={(e) => { setMarks({ ...marks, [s.id]: e.target.value.replace(/[^0-9]/g, '') }); setRetake(null); }} />
                  </div>
                );
              })}
            </section>
            {bad && <p className="field-error" style={{ margin: 0 }}>الدرجة من 0 إلى 100.</p>}
            {Object.keys(parsed).length > 0 && (
              <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
                  <span className="type-label">{allIn ? 'معدّلك' : 'المعدّل حتى الآن'}</span>
                  <span className="tally" style={{ fontSize: 'var(--text-32)' }}><span className="num">{average(Object.values(parsed)).toFixed(2)}</span><small>%</small></span>
                </div>
                <p className="type-meta" style={{ margin: 0 }}>
                  {chosen.size === 0 ? 'لا مادة للدور التالي.' : <>تدخل الدور التالي بـ <Num>{chosen.size}</Num> {chosen.size === 1 ? 'مادة' : 'مواد'}. علّمنا تلقائياً كل مادة تحت <Num>{PASS_MARK}</Num>؛ تأكّد من نتيجتك وتعليمات الوزارة.</>}
                </p>
              </section>
            )}
            <button className="btn btn-primary btn-block" disabled={!allIn || bad} onClick={save}>احفظ</button>
            <p className="type-meta" style={{ margin: 0 }}>درجاتك تبقى على جهازك ولا تُرسل لأحد. تحذفها من الإعدادات متى شئت.</p>
          </>
        )}
        <Footer />
      </div>
    </>
  );
}
