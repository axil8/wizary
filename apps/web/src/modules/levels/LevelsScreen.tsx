// Earned levels per topic (Z28), module `levels`, off by default. The skill map of the Socratic method:
// 0 to 5 per topic, raised only by marked work without hints, on different questions and days; a lost mark
// on a review lowers it. A strong topic left alone for a week sends one question back without warning.
import type { QuestionSummary } from '@wizary/shared';
import { useApi } from '../../lib/api';
import { Link } from '../../lib/router';
import { MathText } from '../../components/Math';
import { AppBar, ErrorState, Num } from '../../components/ui';

interface TopicRow { topicId: string; chapterNo: number; chapterName: string; name: string; level: number; levelName: string; next: string }

function Bar({ level }: { level: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 4 }} aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} style={{ blockSize: 6, borderRadius: 'var(--radius-full)', background: n <= level ? 'var(--accent)' : 'var(--border-secondary)' }} />
      ))}
    </div>
  );
}

export function LevelsScreen() {
  const d = useApi<{ topics: TopicRow[]; check: QuestionSummary | null }>('/api/levels');
  const chapters = d.state === 'ready' ? [...new Set(d.data.topics.map((t) => `${t.chapterNo}|${t.chapterName}`))] : [];
  return (
    <>
      <AppBar title="مستواك بكل موضوع" back="/home" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <p className="type-meta" style={{ margin: 0 }}>
          يرتفع المستوى فقط إذا أخذت الدرجة كاملة بلا تلميح، في سؤالين مختلفين وبيومين مختلفين. فتح الحل أو التلميحات لا يرفعه، وإذا ضاعت الدرجة بالمراجعة ينزل.
        </p>
        {d.state === 'ready' && d.data.check && (
          <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <h2 className="type-section" style={{ margin: 0 }}>سؤال مراجعة بلا تنبيه</h2>
            <p className="type-meta" style={{ margin: 0 }}>موضوع قوي عندك ما رجعت له من أسبوع. تأكّد أنه بعده ثابت.</p>
            <MathText src={d.data.check.textMd} className="type-body" />
            <Link to={`/q/${d.data.check.id}/mark`} className="btn btn-primary btn-block">حلّه الآن</Link>
          </section>
        )}
        {d.state === 'loading' && <div className="skeleton" style={{ blockSize: 240, borderRadius: 'var(--radius-lg)' }} />}
        {d.state === 'error' && <ErrorState error={d.error} onRetry={d.reload} />}
        {d.state === 'ready' && d.data.topics.length === 0 && <p className="type-meta">ما في مواضيع مفتوحة بعد.</p>}
        {chapters.map((key) => {
          const [no, name] = key.split('|');
          const rows = d.state === 'ready' ? d.data.topics.filter((t) => `${t.chapterNo}|${t.chapterName}` === key) : [];
          return (
            <section key={key} style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <h2 className="type-section" style={{ margin: 0 }}>الفصل <Num>{Number(no)}</Num>: {name}</h2>
              <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
                {rows.map((t) => (
                  <Link key={t.topicId} to={`/bank?chapter=${t.chapterNo}`} className="list-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 'var(--space-2)' }}>
                    <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'baseline' }}>
                      <span className="type-body" style={{ flex: 1 }}>{t.name}</span>
                      <span className="type-label">{t.levelName} · <Num>{t.level}</Num>/<Num>5</Num></span>
                    </div>
                    <Bar level={t.level} />
                    <span className="type-meta">{t.next}</span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
