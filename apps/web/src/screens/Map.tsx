import { useMemo } from 'react';
import { useApi } from '../lib/api';
import { Link } from '../lib/router';
import { AppBar, EmptyState, ErrorState, Num, Papers, SkeletonRows, Years } from '../components/ui';
import { Icon } from '../components/Icon';

interface MapTopic {
  topicId: string; name: string; chapterNo: number; chapterName: string;
  marksByYear: Record<string, number>; yearsAppeared: number; marksShare: number;
  bankCount: number; own: { score: number; max: number };
}
interface MapData { years: number[]; papers: { year: number; round: number; sourceUrl: string }[]; topics: MapTopic[] }

const pct = (x: number) => `${Math.round(x * 100)}%`;

export function MapScreen() {
  const q = useApi<MapData>('/api/map');
  const chapters = useMemo(() => {
    if (q.state !== 'ready') return [];
    const m = new Map<number, { name: string; topics: MapTopic[] }>();
    for (const t of q.data.topics) {
      if (!m.has(t.chapterNo)) m.set(t.chapterNo, { name: t.chapterName, topics: [] });
      m.get(t.chapterNo)!.topics.push(t);
    }
    return [...m.entries()];
  }, [q]);

  return (
    <>
      <AppBar title="تاريخ الأسئلة" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {q.state === 'loading' && <SkeletonRows rows={6} />}
        {q.state === 'error' && <ErrorState error={q.error} onRetry={q.reload} />}
        {q.state === 'ready' && (
          <>
            <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
              {q.data.years.length > 0 ? (
                <p className="type-body" style={{ margin: 0 }}>
                  كم مرة جاء كل موضوع في الأسئلة الوزارية السابقة، من <Papers n={q.data.papers.length} /> متحقق منها
                  (<Num>{q.data.years[0]}</Num>–<Num>{q.data.years[q.data.years.length - 1]}</Num>).
                </p>
              ) : (
                <p className="type-body" style={{ margin: 0 }}>
                  هنا يظهر كم مرة جاء كل موضوع في الأسئلة الوزارية السابقة، بالسنة. ما أضفنا أوراقاً وزارية متحقق منها بعد، فعمود التاريخ فارغ الآن.
                </p>
              )}
              {q.data.years.length > 0 && (
                <div style={{ display: 'flex', gap: 3 }} aria-hidden>
                  {q.data.years.map((y) => (
                    <span key={y} className="type-meta num" style={{ flex: 1, textAlign: 'center' }}>{y}</span>
                  ))}
                </div>
              )}
              <p className="type-meta" style={{ margin: 0 }}>
                هذا سجل لما مضى فقط. الامتحان قد يأتي من أي موضوع في المنهج.
              </p>
              {/* Z16: hidden by itself while the exam_history module is off. */}
              <Link to="/history" className="btn btn-ghost" style={{ justifySelf: 'start', paddingInline: 0 }}>
                سجل الأدوار: كل مادة بالسنة والدور <Icon name="chevron" size={16} />
              </Link>
              <Link to="/map/backtest" className="btn btn-ghost" style={{ justifySelf: 'start', paddingInline: 0 }}>
                كيف نختبر دقة هذا السجل؟ <Icon name="chevron" size={16} />
              </Link>
            </section>

            {chapters.map(([no, ch]) => (
              <section key={no} style={{ display: 'grid', gap: 'var(--space-2)' }}>
                <h2 className="type-section" style={{ margin: 0 }}>
                  الفصل <Num>{no}</Num> · {ch.name}
                </h2>
                <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
                  {ch.topics.map((t) => (
                    <Link key={t.topicId} to={`/bank?topic=${t.topicId}`} className="list-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 'var(--space-2)' }}>
                      <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'baseline' }}>
                        <span className="type-section" style={{ flex: 1 }}>{t.name}</span>
                        <span className="type-meta"><Num>{t.bankCount}</Num> في البنك</span>
                      </div>
                      {q.data.years.length > 0 && (
                        <>
                          <div style={{ display: 'flex', gap: 3 }} aria-label={`ظهر في ${t.yearsAppeared} من ${q.data.years.length} سنوات`}>
                            {q.data.years.map((y) => (
                              <span
                                key={y}
                                title={`${y}: ${t.marksByYear[y] ?? 0}`}
                                style={{ flex: 1, blockSize: 10, borderRadius: 3, background: t.marksByYear[y] ? 'var(--accent)' : 'var(--bg-tertiary)', opacity: t.marksByYear[y] ? 0.35 + Math.min(0.65, (t.marksByYear[y] ?? 0) / 20) : 1 }}
                              />
                            ))}
                          </div>
                          <span className="type-meta">
                            ظهر في <Num>{t.yearsAppeared}</Num> من <Years n={q.data.years.length} /> · <Num>{pct(t.marksShare)}</Num> من الدرجات
                          </span>
                        </>
                      )}
                      <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
                        <span className="type-meta" style={{ flex: 'none' }}>درجاتك</span>
                        <div className="progress" style={{ flex: 1 }}>
                          <i style={{ inlineSize: t.own.max ? pct(t.own.score / t.own.max) : '0%' }} />
                        </div>
                        <span className="type-meta num" style={{ flex: 'none', minInlineSize: 40, textAlign: 'end' }}>
                          {t.own.max ? `${t.own.score} / ${t.own.max}` : '—'}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ))}
            {q.data.topics.length === 0 && <EmptyState icon="map" title="لا توجد مواضيع بعد" />}
          </>
        )}
      </div>
    </>
  );
}

interface Backtest { k: number; gate: number; results: { testYear: number; trainYears: number[]; coverage: number }[]; meanCoverage: number | null; passes: boolean; years: number[] }

export function BacktestScreen() {
  const q = useApi<Backtest>('/api/map/backtest');
  return (
    <>
      <AppBar title="اختبار السجل" back="/map" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <p className="type-body" style={{ margin: 0 }}>
            لكل سنة، نرتّب المواضيع حسب درجاتها في السنوات التي قبلها فقط، ونأخذ أعلى <Num>10</Num>، ثم نقيس كم غطّت من درجات تلك السنة.
            ننشر النتيجة كما هي، حتى لو كانت ضعيفة.
          </p>
          <p className="type-meta" style={{ margin: 0 }}>
            إذا غطّت أقل من <Num>60%</Num> في أي سنة، نعرض الخريطة سجلاً فقط ولا نعتمد عليها في التوجيه.
          </p>
        </section>
        {q.state === 'loading' && <SkeletonRows rows={3} />}
        {q.state === 'error' && <ErrorState error={q.error} onRetry={q.reload} />}
        {q.state === 'ready' && q.data.results.length === 0 && (
          <EmptyState icon="clock" title="ما عندنا سنوات كافية بعد" body="نحتاج ثلاث سنوات على الأقل من أوراق متحقق منها حتى نختبر سنة واحدة." />
        )}
        {q.state === 'ready' && q.data.results.length > 0 && (
          <div className="card divided" style={{ paddingBlock: 0 }}>
            {q.data.results.map((r) => (
              <div key={r.testYear} style={{ display: 'flex', justifyContent: 'space-between', paddingBlock: 'var(--space-3)' }}>
                <span className="type-body">سنة <Num>{r.testYear}</Num> (مقارنة بـ<Years n={r.trainYears.length} /> قبلها)</span>
                <span className={`badge ${r.coverage >= q.data.gate ? 'badge-ok' : 'badge-bad'}`}><Num>{pct(r.coverage)}</Num></span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
