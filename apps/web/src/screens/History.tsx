// سجل الأدوار (Z16, /history and /history/:exam): for each exam subject, which topic came in which year and
// round, with the exam date and a link to the paper's source. History only, from approved past papers; it
// never says what will come. A subject with no approved paper yet shows its empty state.
import { useMemo, useState } from 'react';
import {
  ROUND_AR, ROUND_SHORT_AR, stageAr,
  type HistoryDetail, type HistoryIndexEntry, type HistoryTopic,
} from '@wizary/shared';
import { useApi } from '../lib/api';
import { Link } from '../lib/router';
import { readChoice } from '../lib/study';
import { AppBar, Count, EmptyState, ErrorState, Footer, Marks, Num, Papers, Questions, SkeletonRows } from '../components/ui';
import { Icon } from '../components/Icon';

const PAST_ONLY = 'هذا سجل لما مضى فقط، من الأوراق الوزارية المعتمدة. الامتحان قد يأتي من أي موضوع في المنهج.';

const years = (a: number | null, b: number | null) =>
  a === null || b === null ? null : <Num>{a === b ? a : `${a}–${b}`}</Num>; // one LTR isolate, so it reads 2023–2025

export function HistoryIndex() {
  const q = useApi<{ subjects: HistoryIndexEntry[] }>('/api/history');
  // The student's own stage first, if they picked one on this device.
  const groups = useMemo(() => {
    if (q.state !== 'ready') return [];
    const mine = readChoice();
    const m = new Map<string, { label: string; mine: boolean; subjects: HistoryIndexEntry[] }>();
    for (const s of q.data.subjects) {
      const key = `${s.stage}-${s.branch}`;
      if (!m.has(key)) m.set(key, { label: stageAr(s.stage, s.branch), mine: !!mine && mine.stage === s.stage && mine.branch === s.branch, subjects: [] });
      m.get(key)!.subjects.push(s);
    }
    return [...m.values()].sort((a, b) => Number(b.mine) - Number(a.mine));
  }, [q]);

  return (
    <>
      <AppBar title="سجل الأدوار" back="/map" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <p className="type-body" style={{ margin: 0 }}>
            اختر المادة لترى أي موضوع جاء في أي سنة وأي دور، مع تاريخ الامتحان ورابط الورقة.
          </p>
          <p className="type-meta" style={{ margin: 0 }}>{PAST_ONLY}</p>
        </section>
        {q.state === 'loading' && <SkeletonRows rows={6} />}
        {q.state === 'error' && <ErrorState error={q.error} onRetry={q.reload} />}
        {q.state === 'ready' && q.data.subjects.length === 0 && (
          <EmptyState icon="clock" title="لا توجد مواد مفتوحة الآن" />
        )}
        {groups.map((g) => (
          <section key={g.label} style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <h2 className="type-section" style={{ margin: 0 }}>{g.label}</h2>
            <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
              {g.subjects.map((s) => (
                <Link key={s.examSubjectId} to={`/history/${s.examSubjectId}`} className="list-row" style={{ alignItems: 'center' }}>
                  <span style={{ flex: 1, display: 'grid', gap: 2 }}>
                    <span className="type-body">{s.nameAr}</span>
                    {s.papers > 0 ? (
                      <span className="type-meta"><Papers n={s.papers} /> · {years(s.firstYear, s.lastYear)}</span>
                    ) : (
                      <span className="type-meta">لا توجد أوراق معتمدة بعد</span>
                    )}
                  </span>
                  <Icon name="chevron" size={16} />
                </Link>
              ))}
            </div>
          </section>
        ))}
        <Footer />
      </div>
    </>
  );
}

export function HistoryExam({ exam }: { exam: string }) {
  const q = useApi<HistoryDetail>(`/api/history/${encodeURIComponent(exam)}`);
  const [year, setYear] = useState<number | null>(null);
  const data = q.state === 'ready' ? q.data : null;
  const allYears = useMemo(() => (data ? [...new Set(data.papers.map((p) => p.year))] : []), [data]);
  const shown = (t: HistoryTopic) => (year === null ? t.appearances : t.appearances.filter((a) => a.year === year));

  return (
    <>
      <AppBar title={data ? `${data.exam.nameAr} · ${stageAr(data.exam.stage, data.exam.branch)}` : 'سجل الأدوار'} back="/history" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {q.state === 'loading' && <SkeletonRows rows={6} />}
        {q.state === 'error' && <ErrorState error={q.error} onRetry={q.reload} />}
        {data && data.papers.length === 0 && (
          <EmptyState
            icon="clock"
            title="لا توجد أوراق معتمدة لهذه المادة بعد"
            body="نضيف كل ورقة وزارية بعد التحقق منها، مع سنتها ودورها ورابط مصدرها. عندها يظهر هنا أي موضوع جاء فيها."
            action={<Link to="/history" className="btn btn-secondary">مواد أخرى</Link>}
          />
        )}
        {data && data.papers.length > 0 && (
          <>
            <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <p className="type-body" style={{ margin: 0 }}>
                من <Papers n={data.papers.length} /> معتمدة ({years(allYears[allYears.length - 1] ?? null, allYears[0] ?? null)}). اضغط على أي سؤال لتحلّه.
              </p>
              <p className="type-meta" style={{ margin: 0 }}>{PAST_ONLY}</p>
            </section>

            <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <h2 className="type-section" style={{ margin: 0 }}>الأوراق</h2>
              <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
                {data.papers.map((p) => (
                  <div key={p.id} className="list-row" style={{ alignItems: 'center' }}>
                    <span style={{ flex: 1, display: 'grid', gap: 2 }}>
                      <span className="type-body"><Num>{p.year}</Num> · {ROUND_AR[p.round]}{p.legacyBranch ? ` · ${p.legacyBranch === 'biology' ? 'الإحيائي' : 'التطبيقي'}` : ''}</span>
                      <span className="type-meta">
                        {p.examDate ? <>امتحان <Num>{p.examDate}</Num> · </> : null}
                        <Questions n={p.questions} /> · <Marks n={p.marks} />
                      </span>
                    </span>
                    <a className="btn btn-ghost" href={p.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ minBlockSize: 44 }}>المصدر</a>
                  </div>
                ))}
              </div>
            </section>

            {allYears.length > 1 && (
              <div style={{ display: 'flex', gap: 'var(--space-2)', overflowX: 'auto', paddingBlockEnd: 2 }} role="group" aria-label="السنة">
                <button className="chip" aria-pressed={year === null} onClick={() => setYear(null)}>كل السنوات</button>
                {allYears.map((y) => (
                  <button key={y} className="chip" aria-pressed={year === y} onClick={() => setYear(y)}><Num>{y}</Num></button>
                ))}
              </div>
            )}

            {data.chapters.map((ch) => (
              <section key={ch.no} style={{ display: 'grid', gap: 'var(--space-2)' }}>
                <h2 className="type-section" style={{ margin: 0 }}>الفصل <Num>{ch.no}</Num> · {ch.name}</h2>
                <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
                  {ch.topics.map((t) => {
                    const list = shown(t);
                    return (
                      <div key={t.topicId} className="list-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 'var(--space-2)' }}>
                        <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'baseline' }}>
                          <span className="type-body" style={{ flex: 1 }}>{t.name}</span>
                          {list.length > 0 && (
                            <span className="type-meta"><Count n={list.length} one="مرة واحدة" two="مرتين" few="مرات" many="مرة" /> · <Marks n={list.reduce((s, a) => s + a.marks, 0)} /></span>
                          )}
                        </div>
                        {list.length === 0 ? (
                          <span className="type-meta">{year === null ? 'لم يأتِ في الأوراق المعتمدة' : <>لم يأتِ في <Num>{year}</Num></>}</span>
                        ) : (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-1_5)' }}>
                            {list.map((a) => (
                              <Link key={a.questionId} to={`/q/${a.questionId}`} className="chip" style={{ minBlockSize: 44 }}
                                aria-label={`${a.year} ${ROUND_AR[a.round]}${a.number ? ` سؤال ${a.number}` : ''}`}>
                                <Num>{a.year}</Num> {ROUND_SHORT_AR[a.round]}
                                {a.number && <> · س<Num>{a.number}</Num></>}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </>
        )}
        <Footer />
      </div>
    </>
  );
}
