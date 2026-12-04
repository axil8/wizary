import { useMemo } from 'react';
import type { QuestionSummary, Topic } from '@wizary/shared';
import { useApi } from '../lib/api';
import { Link, navigate } from '../lib/router';
import { S } from '../lib/strings';
import { MathText } from '../components/Math';
import { Icon } from '../components/Icon';
import { AppBar, EmptyState, ErrorState, Marks, Num, Questions, SampleBadge, SkeletonRows } from '../components/ui';

type TopicWithCount = Topic & { questionCount: number };

/** First line of the statement only, so rows stay one idea tall. */
function firstLine(md: string) {
  return md.length > 140 ? md.slice(0, md.lastIndexOf(' ', 140)) + '…' : md;
}

export function Bank({ search }: { search: string }) {
  const params = new URLSearchParams(search);
  const chapter = params.get('chapter');
  const topic = params.get('topic');
  const topics = useApi<{ topics: TopicWithCount[] }>('/api/topics');
  const qs = useApi<{ questions: QuestionSummary[] }>(`/api/questions${topic ? `?topic=${encodeURIComponent(topic)}` : chapter ? `?chapter=${chapter}` : ''}`);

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

  const setChapter = (c: number | null) => navigate(c ? `/bank?chapter=${c}` : '/bank', { replace: true });

  return (
    <>
      <AppBar title={S.bankTitle} />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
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

        {(qs.state === 'loading' || topics.state === 'loading') && <SkeletonRows rows={5} />}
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
                          <Num>{q.year}</Num> · {q.round === 2 ? 'الدور الثاني' : 'الدور الأول'}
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
