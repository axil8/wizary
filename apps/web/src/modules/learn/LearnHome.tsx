// Z29 /learn: the front door when `learn` is on. Pick a subject to learn; daily cards and «اختبر نفسك»
// (random questions, the old front door) sit underneath.
import { useApi } from '../../lib/api';
import { Link } from '../../lib/router';
import { readChoice } from '../../lib/study';
import { useModuleOn } from '../../lib/modules';
import { Icon } from '../../components/Icon';
import { AppBar, EmptyState, ErrorState, Num, SkeletonRows } from '../../components/ui';
import { streak, studiedToday } from './store';
import './learn.css';

interface Subject { id: string; stage: number; branch: string; nameAr: string; lessons: number }

export function LearnHome() {
  const d = useApi<{ subjects: Subject[] }>('/api/learn');
  const cardsOn = useModuleOn('daily_cards');
  const choice = readChoice();
  const chosen = new Set(choice?.subjects ?? []);
  // Only the student's own grade: a grade-6 pupil is never offered grade-12 lessons.
  const subjects = d.state === 'ready'
    ? d.data.subjects.filter((s) => !choice || s.stage === choice.stage).sort((a, b) => Number(chosen.has(b.id)) - Number(chosen.has(a.id)))
    : [];
  const days = streak();
  return (
    <>
      <AppBar title="تعلّم" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-5)' }}>
        <div style={{ display: 'grid', gap: 'var(--space-1)' }}>
          <h1 className="type-display" style={{ margin: 0 }}>نفهم أولاً، بعدين نحل</h1>
          <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}>كل موضوع: بطاقات قصيرة بطريقة كتابك، مثال محلول، «وين الغلط؟»، و3 محاولات سهلة. بعدها أسئلة الوزاري.</p>
        </div>

        {cardsOn && (
          <Link to="/cards" className="card" style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
            <span style={{ color: 'var(--accent)' }}><Icon name="bulb" size={24} /></span>
            <span style={{ flex: 1, display: 'grid', gap: 2 }}>
              <span className="type-section">بطاقات اليوم</span>
              <span className="type-label">{studiedToday() ? 'خلّصت جزءاً اليوم. تقدر تكمّل.' : '10 بطاقات، 3 دقائق.'}{days > 0 && <> · سلسلتك <Num>{days}</Num> {days === 1 ? 'يوم' : 'أيام'}</>}</span>
            </span>
            <Icon name="chevron" size={18} />
          </Link>
        )}

        <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h2 className="type-section" style={{ margin: 0 }}>اختر المادة</h2>
          {d.state === 'loading' && <SkeletonRows rows={3} />}
          {d.state === 'error' && <ErrorState error={d.error} onRetry={d.reload} />}
          {d.state === 'ready' && subjects.length === 0 && <EmptyState icon="book" title="الدروس قيد التحضير" body="أول الدروس تجهز قريباً. لحد ذاك، جرّب أسئلة البنك." action={<Link to="/bank" className="btn btn-secondary">افتح البنك</Link>} />}
          {subjects.length > 0 && (
            <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
              {subjects.map((s) => {
                return (
                  <Link key={s.id} to={`/learn/s/${s.id}`} className="list-row" style={{ alignItems: 'center' }}>
                    <span style={{ flex: 1, display: 'grid', gap: 2 }}>
                      <span className="type-section">{s.nameAr}</span>
                      <span className="type-label"><Num>{s.lessons}</Num> درساً{chosen.has(s.id) ? ' · من موادك' : ''}</span>
                    </span>
                    <Icon name="chevron" size={18} />
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h2 className="type-section" style={{ margin: 0 }}>اختبر نفسك</h2>
          <p className="type-label" style={{ margin: 0 }}>أسئلة بأسلوب الوزاري من كل الفصول، تصحّحها بنفسك مجاناً.</p>
          <Link to="/bank" className="btn btn-secondary btn-block">ابدأ أسئلة عشوائية</Link>
        </section>
      </div>
    </>
  );
}
