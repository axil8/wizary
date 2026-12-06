import type { SimilarQuestion } from '@wizary/shared';
import { useApi } from '../lib/api';
import { useModuleOn } from '../lib/modules';
import { Link } from '../lib/router';
import { MathText } from './Math';
import { Icon } from './Icon';
import { EmptyState, ErrorState, Marks, SampleBadge, SkeletonRows } from './ui';

const firstLine = (md: string) => (md.length > 100 ? md.slice(0, md.lastIndexOf(' ', 100)) + '…' : md);

/**
 * Questions to practise after a lost step: a variant of the same question first (same method, other numbers,
 * every step proven by the maths check), then one from the same topic. Stored questions only: no AI call.
 */
export function SimilarQuestions({ questionId, limit = 2 }: { questionId: string; limit?: number }) {
  const on = useModuleOn('similar');
  const q = useApi<{ questions: SimilarQuestion[] }>(on ? `/api/similar/${encodeURIComponent(questionId)}?limit=${limit}` : null);
  if (!on) return null;
  if (q.state === 'loading') return <SkeletonRows rows={limit} />;
  if (q.state === 'error') return <ErrorState error={q.error} onRetry={q.reload} />;
  if (q.data.questions.length === 0) {
    return <EmptyState icon="list" title="ما عندنا سؤال مشابه لهذا بعد" body="جرّب سؤالاً آخر من نفس الفصل في البنك." />;
  }
  return (
    <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
      {q.data.questions.map((s) => (
        <Link key={s.id} to={`/q/${s.id}`} className="list-row">
          <div style={{ flex: 1, minInlineSize: 0, display: 'grid', gap: 'var(--space-1_5)' }}>
            <MathText src={firstLine(s.textMd)} className="type-body" />
            <span className="type-meta" style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
              {s.reason === 'variant' ? 'نفس الطريقة بأرقام أخرى' : 'من نفس الموضوع'} · <Marks n={s.marks} />
              {s.tried && <span className="badge badge-neutral">حليته سابقاً</span>}
              {s.sourceKind === 'sample' && <SampleBadge />}
            </span>
          </div>
          <span style={{ color: 'var(--icon-secondary)', alignSelf: 'center' }}><Icon name="chevron" size={18} /></span>
        </Link>
      ))}
    </div>
  );
}
