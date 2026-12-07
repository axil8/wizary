// Z29 /learn/s/:exam: one subject's chapters and topics. The first topic not finished says «ابدأ هنا».
import { useApi } from '../../lib/api';
import { Link } from '../../lib/router';
import { Icon } from '../../components/Icon';
import { AppBar, EmptyState, ErrorState, Num, SampleBadge, SkeletonRows } from '../../components/ui';
import { ApiErr } from '../../lib/api';
import { doneLessons } from './store';
import './learn.css';

interface TopicRow { topicId: string; chapterNo: number; chapterName: string; name: string; minutes: number | null; draft: boolean | null; questions: number }

export function LearnSubject({ exam }: { exam: string }) {
  const d = useApi<{ exam: { nameAr: string }; topics: TopicRow[] }>(`/api/learn/subject/${encodeURIComponent(exam)}`);
  const done = doneLessons();
  const topics = d.state === 'ready' ? d.data.topics : [];
  const firstOpen = topics.find((t) => t.minutes !== null && !done[t.topicId])?.topicId;
  const chapters = [...new Map(topics.map((t) => [t.chapterNo, t.chapterName])).entries()];
  const finished = topics.filter((t) => done[t.topicId]).length;
  const withLesson = topics.filter((t) => t.minutes !== null).length;
  return (
    <>
      <AppBar title={d.state === 'ready' ? d.data.exam.nameAr : 'تعلّم'} back="/learn" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-5)' }}>
        {d.state === 'loading' && <SkeletonRows rows={6} />}
        {d.state === 'error' && (d.error instanceof ApiErr && d.error.status === 404
          ? <EmptyState icon="book" title="دروس هذه المادة قيد التحضير" body="لحد ما تجهز، تدرّب على أسئلتها وصحّح حلّك بنفسك مجاناً." action={<Link to={`/bank?exam=${encodeURIComponent(exam)}`} className="btn btn-secondary">أسئلة المادة</Link>} />
          : <ErrorState error={d.error} onRetry={d.reload} />)}
        {d.state === 'ready' && (
          <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <span className="type-label">خلّصت <Num>{finished}</Num> من <Num>{withLesson}</Num> دروس</span>
            <div className="progress"><i style={{ inlineSize: `${withLesson ? (finished / withLesson) * 100 : 0}%` }} /></div>
          </div>
        )}
        {chapters.map(([no, name]) => (
          <section key={no} style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <h2 className="type-section" style={{ margin: 0 }}>الفصل <Num>{no}</Num>: {name}</h2>
            <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
              {topics.filter((t) => t.chapterNo === no).map((t) => {
                const has = t.minutes !== null;
                const row = (
                  <>
                    <span style={{ flex: 'none', color: done[t.topicId] ? 'var(--success)' : 'var(--icon-secondary)' }}><Icon name={done[t.topicId] ? 'check' : 'book'} size={20} /></span>
                    <span style={{ flex: 1, display: 'grid', gap: 2 }}>
                      <span className="type-body">{t.name}</span>
                      <span className="type-meta" style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
                        {has ? <><Num>{t.minutes}</Num> دقائق{t.questions > 0 && <> · أسئلة بعده: <Num>{t.questions}</Num></>}</> : 'الدرس قيد التحضير'}
                        {t.draft && <SampleBadge />}
                        {t.topicId === firstOpen && <span className="badge badge-ok">ابدأ هنا</span>}
                      </span>
                    </span>
                    {has && <Icon name="chevron" size={18} />}
                  </>
                );
                return has ? (
                  <Link key={t.topicId} to={`/learn/t/${t.topicId}`} className="list-row" style={{ alignItems: 'center' }}>{row}</Link>
                ) : (
                  <div key={t.topicId} className="list-row" style={{ alignItems: 'center', opacity: 0.6 }}>{row}</div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
