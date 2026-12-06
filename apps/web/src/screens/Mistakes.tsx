import { useState } from 'react';
import type { LostStep, QuestionSummary } from '@wizary/shared';
import { isoDate } from '@wizary/shared';
import { useApi } from '../lib/api';
import { Link } from '../lib/router';
import { S } from '../lib/strings';
import { MathText } from '../components/Math';
import { Icon } from '../components/Icon';
import { SimilarQuestions } from '../components/Similar';
import { useModuleOn } from '../lib/modules';
import { AppBar, EmptyState, ErrorState, Marks, Num, SampleBadge, SkeletonRows } from '../components/ui';

interface Item {
  question: QuestionSummary; box: number; boxes: number; dueAt: number; due: boolean; lapses: number; lastScore: number | null;
  lostSteps: LostStep[];
}

const firstLine = (md: string) => (md.length > 110 ? md.slice(0, md.lastIndexOf(' ', 110)) + '…' : md);

/** The notebook: every question with lost marks, the steps lost, and when each comes back (3, 7, 14 days). */
export function Mistakes() {
  const q = useApi<{ items: Item[] }>('/api/mistakes');
  const [tab, setTab] = useState<'due' | 'all'>('due');
  const items = q.state === 'ready' ? (tab === 'due' ? q.data.items.filter((i) => i.due) : q.data.items) : [];
  const dueCount = q.state === 'ready' ? q.data.items.filter((i) => i.due).length : 0;
  return (
    <>
      <AppBar title="أخطائي" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <p className="type-label" style={{ margin: 0 }}>
          كل سؤال خسرت فيه درجات يُحفظ هنا مع الخطوة التي ضاعت، ويرجع لك للمراجعة بعد <Num>3</Num> أيام، ثم أسبوع، ثم أسبوعين. إذا حليته كاملاً كل مرة يخرج من القائمة.
        </p>
        <div className="chips" role="tablist">
          <button className="chip" role="tab" aria-pressed={tab === 'due'} aria-selected={tab === 'due'} onClick={() => setTab('due')}>
            للمراجعة الآن {q.state === 'ready' && <span className="num">({dueCount})</span>}
          </button>
          <button className="chip" role="tab" aria-pressed={tab === 'all'} aria-selected={tab === 'all'} onClick={() => setTab('all')}>
            كل الأخطاء {q.state === 'ready' && <span className="num">({q.data.items.length})</span>}
          </button>
        </div>
        {q.state === 'loading' && <SkeletonRows rows={4} />}
        {q.state === 'error' && <ErrorState error={q.error} onRetry={q.reload} />}
        {q.state === 'ready' && items.length === 0 && (
          tab === 'due' && q.data.items.length > 0 ? (
            <EmptyState icon="check" title="ما عندك مراجعات اليوم" body="الأسئلة الباقية ترجع لك في موعدها." />
          ) : (
            <EmptyState icon="list" title="ما عندك أخطاء محفوظة" body="حل أسئلة من البنك وصحّح حلّك؛ أي سؤال تخسر فيه درجات يظهر هنا." action={<Link to="/bank" className="btn btn-primary">افتح البنك</Link>} />
          )
        )}
        {items.length > 0 && (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-3)' }}>
            {items.map((i) => <NotebookCard key={i.question.id} i={i} />)}
          </ul>
        )}
        {items.length > 0 && (
          <p className="type-meta" style={{ margin: 0 }}>مجموع درجات هذه الأسئلة: <Marks n={items.reduce((a, i) => a + i.question.marks, 0)} /></p>
        )}
      </div>
    </>
  );
}

function NotebookCard({ i }: { i: Item }) {
  const [similar, setSimilar] = useState(false);
  const similarOn = useModuleOn('similar');
  return (
    <li className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <Link to={`/q/${i.question.id}`} className="list-row">
        <div style={{ flex: 1, minInlineSize: 0, display: 'grid', gap: 'var(--space-1_5)' }}>
          <MathText src={firstLine(i.question.textMd)} className="type-body" />
          <span className="type-meta" style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
            {i.lastScore !== null && (<>آخر درجة <Num>{i.lastScore} / {i.question.marks}</Num> ·</>)}
            <span>المراجعة <Num>{i.box}</Num> من <Num>{i.boxes}</Num></span> ·
            {i.due ? <span className="badge badge-bad">مستحقة الآن</span> : <span>ترجع في <Num>{isoDate(i.dueAt)}</Num></span>}
            {i.question.sourceKind === 'sample' && <SampleBadge />}
          </span>
        </div>
        <span style={{ color: 'var(--icon-secondary)', alignSelf: 'center' }}><Icon name="chevron" size={18} /></span>
      </Link>
      <div style={{ display: 'grid', gap: 'var(--space-2)', padding: '0 var(--space-4) var(--space-3)' }}>
        {i.lostSteps.length > 0 && (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-2)' }} aria-label="الخطوات التي ضاعت">
            {i.lostSteps.map((l) => (
              <li key={l.order} className="tint" style={{ display: 'grid', gap: 'var(--space-1)' }}>
                <span className="type-label" style={{ color: 'var(--error)' }}>ضاعت درجة {S.step} <Num>{l.order}</Num></span>
                {l.whyMd && <MathText src={l.whyMd} className="type-body" />}
              </li>
            ))}
          </ul>
        )}
        {similarOn && <button className="btn btn-ghost" style={{ justifySelf: 'start', minBlockSize: 44, paddingInline: 0 }} aria-expanded={similar} onClick={() => setSimilar((o) => !o)}>
          <Icon name="list" size={16} /> {similar ? 'إخفاء السؤال المشابه' : 'تمرّن على سؤال مشابه'}
        </button>}
        {similar && <SimilarQuestions questionId={i.question.id} limit={1} />}
      </div>
    </li>
  );
}
