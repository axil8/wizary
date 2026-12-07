// Z29: the home screens' way into learn first: the next lesson to read, and today's cards.
import { useApi } from '../../lib/api';
import { useModuleOn } from '../../lib/modules';
import { readChoice } from '../../lib/study';
import { Link } from '../../lib/router';
import { Icon } from '../../components/Icon';
import { Num } from '../../components/ui';
import { streak } from './store';

export function LearnCard() {
  const on = useModuleOn('learn');
  const cards = useModuleOn('daily_cards');
  const d = useApi<{ subjects: { stage: number }[] }>(on ? '/api/learn' : null);
  const stage = readChoice()?.stage;
  if (!on) return null;
  // Hidden while the student's grade has no lessons yet (grade 6 today): the card would lead to an empty screen.
  if (d.state === 'ready' && stage && !d.data.subjects.some((s) => s.stage === stage)) return null;
  const days = streak();
  return (
    <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
      <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
        <span style={{ color: 'var(--accent)' }}><Icon name="bulb" size={24} /></span>
        <div style={{ flex: 1 }}>
          <h2 className="type-section" style={{ margin: 0 }}>تعلّم قبل ما تحل</h2>
          <p className="type-meta" style={{ margin: 0 }}>دروس قصيرة بطريقة كتابك، ثم 3 محاولات سهلة.{days > 0 && <> سلسلتك <Num>{days}</Num> {days === 1 ? 'يوم' : 'أيام'}.</>}</p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
        <Link to="/learn" className="btn btn-primary" style={{ flex: 1 }}>الدروس</Link>
        {cards && <Link to="/cards" className="btn btn-secondary" style={{ flex: 1 }}>بطاقات اليوم</Link>}
      </div>
    </section>
  );
}
