import { useMemo } from 'react';
import { ROUND_AR, stageAr, type ExamSubject, type QuestionSummary, type Topic } from '@wizary/shared';
import { useApi } from '../lib/api';
import { Link, navigate } from '../lib/router';
import { S } from '../lib/strings';
import { mySubjects, readChoice } from '../lib/study';
import { MathText } from '../components/Math';
import { Icon } from '../components/Icon';
import { AppBar, EmptyState, ErrorState, Marks, Num, Questions, SampleBadge, SkeletonRows } from '../components/ui';

type TopicWithCount = Topic & { questionCount: number };
type ExamWithCount = ExamSubject & { questionCount: number };

/** First line of the statement only, so rows stay one idea tall. */
function firstLine(md: string) {
  return md.length > 140 ? md.slice(0, md.lastIndexOf(' ', 140)) + '…' : md;
}

export function Bank({ search }: { search: string }) {
  const params = new URLSearchParams(search);
  const chapter = params.get('chapter');
  const topic = params.get('topic');
  // Which exam (stage × branch × subject). Only live subjects with questions are offered; the first one is the default.
  const exams = useApi<{ exams: ExamWithCount[] }>('/api/exams');
  const offered = useMemo(() => (exams.data?.exams ?? []).filter((e) => e.live && e.questionCount > 0), [exams.data]);
  // Opens on the subject the student picked in the welcome flow, when it has questions.
  const preferred = useMemo(() => readChoice()?.subjects.find((id) => offered.some((e) => e.id === id)) ?? null, [offered]);
  const exam = offered.find((e) => e.id === params.get('exam'))?.id ?? preferred ?? mySubjects(offered)[0]?.id ?? null;
  // Tabs: the student's own subjects (plus one opened by a link), never every grade's.
  const tabs = useMemo(() => { const mine = mySubjects(offered); return mine.some((e) => e.id === exam) ? mine : [...mine, ...offered.filter((e) => e.id === exam)]; }, [offered, exam]);
  const ready = exams.state !== 'loading';
  const q = new URLSearchParams();
  if (exam) q.set('exam', exam);
  if (topic) q.set('topic', topic);
  else if (chapter) q.set('chapter', chapter);
  const topics = useApi<{ topics: TopicWithCount[] }>(ready ? `/api/topics${exam ? `?exam=${exam}` : ''}` : null);
  const qs = useApi<{ questions: QuestionSummary[] }>(ready ? `/api/questions${q.size ? `?${q}` : ''}` : null);

  const chapters = useMemo(() => {
    const m = new Map<number, string>();
    topics.data?.topics.forEach((t) => m.set(t.chapterNo, t.chapterName));
    return [...m];
  }, [topics.data]);

  const grouped = useMemo(() => {
    if (qs.state !== 'ready' || topics.state !== 'ready') return [];
    return topics.data.topics
      .map((t) => ({ topic: t, items: qs.data.questions.filter((q) => q.topicId === t.id) }))
      .filter((g) => g.items.length > 0);
  }, [qs, topics]);

  const go = (next: { exam?: string | null; chapter?: number | null }) => {
    const p = new URLSearchParams();
    const e = next.exam !== undefined ? next.exam : exam;
    if (e && e !== (preferred ?? mySubjects(offered)[0]?.id)) p.set('exam', e);
    if (next.chapter) p.set('chapter', String(next.chapter));
    navigate(p.size ? `/bank?${p}` : '/bank', { replace: true });
  };
  const setChapter = (c: number | null) => go({ chapter: c });

  return (
    <>
      <AppBar title={S.bankTitle} />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {tabs.length > 1 && (
          <div className="chips" role="toolbar" aria-label="المادة">
            {tabs.map((e) => (
              <button key={e.id} className="chip" aria-pressed={exam === e.id} onClick={() => go({ exam: e.id, chapter: null })}>
                {stageAr(e.stage, e.branch)} · {e.nameAr}
              </button>
            ))}
          </div>
        )}
        {exams.state === 'error' && <ErrorState error={exams.error} onRetry={exams.reload} />}
        <div className="chips" role="toolbar" aria-label="الفصول">
          <button className="chip" aria-pressed={!chapter && !topic} onClick={() => setChapter(null)}>{S.all}</button>
          {chapters.map(([no, name]) => (
            <button key={no} className="chip" aria-pressed={chapter === String(no)} onClick={() => setChapter(no)} title={name}>
              {S.chapterPrefix}<Num>{no}</Num>
            </button>
          ))}
        </div>

        {chapter && chapters.length > 0 && (
          <p className="type-label" style={{ margin: 0 }}>{chapters.find(([n]) => String(n) === chapter)?.[1]}</p>
        )}

        {(!ready || qs.state === 'loading' || topics.state === 'loading') && <SkeletonRows rows={5} />}
        {qs.state === 'error' && <ErrorState error={qs.error} onRetry={qs.reload} />}
        {topics.state === 'error' && qs.state !== 'error' && <ErrorState error={topics.error} onRetry={topics.reload} />}
        {qs.state === 'ready' && topics.state === 'ready' && grouped.length === 0 && (
          <EmptyState title={S.bankEmpty} body={S.bankEmptyBody} />
        )}

        {grouped.map(({ topic, items }) => (
          <section key={topic.id} style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <h2 className="type-section" style={{ margin: 0, display: 'flex', gap: 'var(--space-2)', alignItems: 'baseline' }}>
              {topic.name}
              <span className="type-meta">
                <Questions n={items.length} />
              </span>
            </h2>
            <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
              {items.map((q) => (
                <Link key={q.id} to={`/q/${q.id}`} className="list-row">
                  <div style={{ flex: 1, minInlineSize: 0, display: 'grid', gap: 'var(--space-1_5)' }}>
                    <MathText src={firstLine(q.textMd)} className="type-body" />
                    <div className="type-meta" style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
                      <Marks n={q.marks} />
                      <span aria-hidden>·</span>
                      <span>{S.difficulty[q.difficulty]}</span>
                      {q.sourceKind === 'sample' && <SampleBadge />}
                      {q.year && (
                        <span className="badge badge-neutral">
                          <Num>{q.year}</Num> · {q.round ? ROUND_AR[q.round] : ''}
                        </span>
                      )}
                    </div>
                  </div>
                  <span style={{ color: 'var(--icon-secondary)', alignSelf: 'center' }}>
                    <Icon name="chevron" size={18} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
