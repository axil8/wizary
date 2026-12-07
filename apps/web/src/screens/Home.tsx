import type { QuestionSummary } from '@wizary/shared';
import { useApi } from '../lib/api';
import { Link } from '../lib/router';
import { ShareLinks } from '../modules/share';
import { LearnCard } from '../modules/learn';
import { useSession } from '../lib/session';
import { S } from '../lib/strings';
import { MathText } from '../components/Math';
import { Icon } from '../components/Icon';
import { AppBar, EmptyState, ErrorState, Footer, Marks, Num, SampleBadge, SkeletonRows } from '../components/ui';
import { useModuleOn } from '../lib/modules';

interface Progress {
  chapters: { exam: string; no: number; name: string; total: number; done: number; score: number; max: number; readiness: number | null }[];
  today: (QuestionSummary & { reason: 'review' | 'new' })[];
  lastQuestionId: string | null;
}

const firstLine = (md: string) => (md.length > 90 ? md.slice(0, md.lastIndexOf(' ', 90)) + '…' : md);

export function Home() {
  const mockOn = useModuleOn('mock');
  const paperOn = useModuleOn('weekly_paper');
  const levelsOn = useModuleOn('levels');
  const p = useApi<Progress>('/api/progress');
  const s = useSession();
  return (
    <>
      <AppBar
        title={S.appName}
        end={
          <Link to="/settings" className="icon-btn" aria-label="الإعدادات">
            <Icon name="settings" />
          </Link>
        }
      />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-5)' }}>
        {s && (
          <p className="type-label" style={{ margin: 0 }}>
            {s.session.kind === 'pin' ? 'مشترك' : 'تجربة مجانية'} · التصحيح الذاتي مجاني وبلا حد
            {s.session.kind === 'free' && (<> · <Link to="/pin" style={{ color: 'var(--accent)' }}>أدخل الرمز</Link></>)}
          </p>
        )}

        {p.state === 'ready' && p.data.today.length > 0 && (
          <section className="hero" aria-label="تمرين اليوم">
            <span className="type-label" style={{ color: 'var(--accent)', fontWeight: 600 }}>تمرين اليوم</span>
            <h2>{p.data.today.length === 1 ? 'سؤال واحد ينتظرك' : p.data.today.length === 2 ? 'سؤالان ينتظرانك' : <><span className="num">{p.data.today.length}</span> أسئلة تنتظرك</>}</h2>
            <p className="type-label" style={{ margin: 0 }}>حلّها على ورقتك وصحّح كل خطوة. مجاني وبلا حد.</p>
            <Link to={`/q/${p.data.today[0]!.id}`} className="btn btn-primary">ابدأ بالسؤال الأول</Link>
          </section>
        )}

        <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h2 className="type-title" style={{ margin: 0 }}>أسئلة اليوم</h2>
          {p.state === 'loading' && <SkeletonRows rows={5} />}
          {p.state === 'error' && <ErrorState error={p.error} onRetry={p.reload} />}
          {p.state === 'ready' && p.data.today.length === 0 && (
            <EmptyState icon="check" title="خلّصت كل الأسئلة المتوفرة" body="ارجع لأخطائك أو جرّب امتحاناً تجريبياً." />
          )}
          {p.state === 'ready' && p.data.today.length > 0 && (
            <ol className="card divided" style={{ listStyle: 'none', margin: 0, padding: 0, overflow: 'hidden' }}>
              {p.data.today.map((q, i) => (
                <li key={q.id}>
                  <Link to={`/q/${q.id}`} className="list-row" style={{ alignItems: 'center' }}>
                    <span className="num num-dot" style={q.reason === 'review' ? { background: 'linear-gradient(135deg, #F2A541, #E97C4F)', boxShadow: '0 6px 14px -4px rgb(233 124 79 / .5)' } : undefined}>
                      {i + 1}
                    </span>
                    <div style={{ flex: 1, minInlineSize: 0, display: 'grid', gap: 2 }}>
                      <MathText src={firstLine(q.textMd)} className="type-body" />
                      <span className="type-meta" style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
                        {q.reason === 'review' ? 'مراجعة لخطأ سابق' : 'سؤال جديد'} · <Marks n={q.marks} /> {q.sourceKind === 'sample' && <SampleBadge />}
                      </span>
                    </div>
                    <span style={{ color: 'var(--icon-secondary)' }}><Icon name="chevron" size={18} /></span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h2 className="type-section" style={{ margin: 0 }}>تقدّمك بالفصول</h2>
          <p className="type-meta" style={{ margin: 0 }}>الجاهزية تُحسب فقط من الحلول التي صحّحتها، لا من فتح الأسئلة أو التلميحات.</p>
          {p.state === 'loading' && <SkeletonRows rows={3} />}
          {p.state === 'ready' && (
            <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
              {p.data.chapters.map((c) => (
                <Link key={`${c.exam}-${c.no}`} to={`/bank?chapter=${c.no}`} className="list-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 'var(--space-2)' }}>
                  <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'baseline' }}>
                    <span className="type-body" style={{ flex: 1 }}>{c.name}</span>
                    <span className="type-meta num">{c.done} / {c.total}</span>
                  </div>
                  <div className="progress"><i style={{ inlineSize: `${c.total ? (c.done / c.total) * 100 : 0}%` }} /></div>
                  <span className="type-meta">
                    {c.readiness !== null
                      ? (<>جاهزيتك <Num>{c.readiness}%</Num> · درجاتك فيه <Num>{c.score} / {c.max}</Num></>)
                      : 'ما صحّحت شيئاً منه بعد'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <LearnCard />

        <ShareLinks />

        {levelsOn && <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
            <span style={{ color: 'var(--accent)' }}><Icon name="book" size={24} /></span>
            <div style={{ flex: 1 }}>
              <h2 className="type-section" style={{ margin: 0 }}>مستواك بكل موضوع</h2>
              <p className="type-meta" style={{ margin: 0 }}>من 0 إلى 5. المستوى يرتفع لما تحل بدون تلميح، وبأيام مختلفة.</p>
            </div>
          </div>
          <Link to="/levels" className="btn btn-secondary btn-block">شوف مستواك</Link>
        </section>}

        {paperOn && <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
            <span style={{ color: 'var(--accent)' }}><Icon name="book" size={24} /></span>
            <div style={{ flex: 1 }}>
              <h2 className="type-section" style={{ margin: 0 }}>ورقة الأسبوع</h2>
              <p className="type-meta" style={{ margin: 0 }}>ورقة كاملة من كل الفصول بوقت الامتحان، تتصحّح سؤالاً سؤالاً، وتشتغل بدون نت.</p>
            </div>
          </div>
          <Link to="/paper" className="btn btn-primary btn-block">افتح ورقة هذا الأسبوع</Link>
        </section>}

        {mockOn && <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
            <span style={{ color: 'var(--accent)' }}><Icon name="clock" size={24} /></span>
            <div style={{ flex: 1 }}>
              <h2 className="type-section" style={{ margin: 0 }}>امتحان تجريبي</h2>
              <p className="type-meta" style={{ margin: 0 }}>سؤال من كل فصل، بوقت محدد، وتصحّح نفسك في النهاية.</p>
            </div>
          </div>
          <Link to="/mock" className="btn btn-secondary btn-block">ابدأ</Link>
        </section>}
        <Footer />
      </div>
    </>
  );
}
