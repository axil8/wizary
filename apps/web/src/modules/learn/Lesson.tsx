// Z29 /learn/t/:topic: one lesson, a card at a time, then 3 easy tries, then the bank's questions.
// Everything is stored text checked on the phone: no marks are recorded and no model runs.
import { useState } from 'react';
import type { LessonCard, LessonTry, QuestionSummary, TopicMethod } from '@wizary/shared';
import { useApi } from '../../lib/api';
import { Link } from '../../lib/router';
import { MathText } from '../../components/Math';
import { Icon } from '../../components/Icon';
import { AppBar, ErrorState, Marks, Num, SampleBadge, SkeletonRows } from '../../components/ui';
import { finishLesson } from './store';
import './learn.css';

interface LessonData {
  topic: { id: string; name: string; chapterNo: number; chapterName: string; examSubjectId: string };
  lesson: { minutes: number; draft: boolean; cards: LessonCard[]; tries: LessonTry[] };
  method: TopicMethod & { book: { titleAr: string; editionYear: number | null; confirmed: boolean; noteAr: string } };
  questions: QuestionSummary[];
  next: { id: string; name: string } | null;
}

const KIND: Record<LessonCard['kind'], string> = { hook: 'ليش يهمّك؟', idea: 'الفكرة', rule: 'القاعدة', example: 'مثال محلول', mistake: 'وين الغلط؟', summary: 'الخلاصة' };

function CardView({ card }: { card: LessonCard }) {
  const [shown, setShown] = useState(0);
  const [fixed, setFixed] = useState(false);
  return (
    <section className="card lesson-card" aria-live="polite">
      {KIND[card.kind] !== card.title && <span className="lesson-kind">{KIND[card.kind]}</span>}
      <h2 className="type-title" style={{ margin: 0 }}>{card.title}</h2>
      {(card.kind === 'hook' || card.kind === 'idea') && <MathText src={card.bodyMd} className="type-body" />}
      {card.kind === 'rule' && <div className="lesson-rule"><MathText src={card.bodyMd} className="type-body" /></div>}
      {card.kind === 'example' && (
        <>
          <div className="tint"><MathText src={card.problemMd} className="type-body" /></div>
          {card.steps.slice(0, shown).map((s, i) => (
            <div key={i} className="lesson-step">
              <MathText src={s.md} className="type-body" />
              <MathText src={s.why} className="type-label" />
            </div>
          ))}
          {shown < card.steps.length && (
            <button className="btn btn-secondary btn-block" onClick={() => setShown(shown + 1)}>
              {shown === 0 ? 'فكّر بأول خطوة، ثم اضغط' : 'الخطوة التالية'}
            </button>
          )}
        </>
      )}
      {card.kind === 'mistake' && (
        <>
          <div className="lesson-wrong"><MathText src={card.wrongMd} className="type-body" /></div>
          {fixed ? (
            <div className="lesson-fix"><MathText src={card.fixMd} className="type-body" /></div>
          ) : (
            <button className="btn btn-secondary btn-block" onClick={() => setFixed(true)}>لقيته؟ شوف الجواب</button>
          )}
        </>
      )}
      {card.kind === 'summary' && (
        <ul style={{ margin: 0, paddingInlineStart: 'var(--space-5)', display: 'grid', gap: 'var(--space-2)' }}>
          {card.points.map((p, i) => <li key={i}><MathText src={p} className="type-body" /></li>)}
        </ul>
      )}
    </section>
  );
}

function TryView({ t, n, onDone }: { t: LessonTry; n: number; onDone: (right: boolean) => void }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <section className="card lesson-card">
      <span className="lesson-kind">جرّب · <Num>{n}</Num> من <Num>3</Num></span>
      <MathText src={t.askMd} className="type-title" />
      <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
        {t.options.map((o, i) => (
          <button key={i} className="btn btn-secondary btn-block lesson-option" disabled={pick !== null && i !== pick && i !== t.correct}
            data-state={pick === null ? undefined : i === t.correct ? 'right' : i === pick ? 'wrong' : undefined}
            onClick={() => pick === null && setPick(i)}>
            <MathText src={o} />
          </button>
        ))}
      </div>
      {pick !== null && (
        <>
          <p className="type-body" style={{ margin: 0 }}>{pick === t.correct ? 'صح! ' : 'قريب. '}<MathText src={t.whyMd} /></p>
          <button className="btn btn-primary btn-block" onClick={() => onDone(pick === t.correct)}>التالي</button>
        </>
      )}
    </section>
  );
}

function MethodNote({ m }: { m: LessonData['method'] }) {
  return (
    <details className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <summary className="type-section" style={{ cursor: 'pointer' }}>طريقة الكتاب بالخطوات</summary>
      <ol style={{ margin: 0, paddingInlineStart: 'var(--space-5)', display: 'grid', gap: 'var(--space-1)' }}>
        {m.steps.map((s, i) => <li key={i}><MathText src={s} className="type-body" /></li>)}
      </ol>
      <p className="type-meta" style={{ margin: 0 }}>
        {m.book.titleAr}{m.pages ? <> · صفحات <span className="num">{m.pages}</span></> : ''}. {m.book.confirmed ? '' : m.book.noteAr}
      </p>
    </details>
  );
}

export function LessonScreen({ topic }: { topic: string }) {
  const d = useApi<LessonData>(`/api/learn/topic/${encodeURIComponent(topic)}`);
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  if (d.state !== 'ready') {
    return (
      <>
        <AppBar title="درس" back="/learn" />
        <div className="screen-inner">{d.state === 'loading' ? <SkeletonRows rows={4} /> : <ErrorState error={d.error} onRetry={d.reload} />}</div>
      </>
    );
  }
  const { lesson, questions, next, method } = d.data;
  const total = lesson.cards.length + lesson.tries.length;
  const back = `/learn/s/${d.data.topic.examSubjectId}`;
  const go = (n: number) => {
    if (n >= total) finishLesson(topic);
    setI(n);
    window.scrollTo({ top: 0 });
  };
  return (
    <>
      <AppBar title={d.data.topic.name} back={back} end={lesson.draft ? <SampleBadge /> : undefined} />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <div className="lesson-dots" aria-hidden>{Array.from({ length: total }, (_, k) => <i key={k} data-on={k <= i ? '' : undefined} />)}</div>
        {i < lesson.cards.length && (
          <>
            <CardView key={i} card={lesson.cards[i]!} />
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              {i > 0 && <button className="btn btn-secondary" onClick={() => go(i - 1)} aria-label="السابق"><Icon name="back" size={18} /></button>}
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => go(i + 1)}>{i === lesson.cards.length - 1 ? 'جاهز؟ جرّب 3 أسئلة سهلة' : 'التالي'}</button>
            </div>
          </>
        )}
        {i >= lesson.cards.length && i < total && (
          <TryView key={i} t={lesson.tries[i - lesson.cards.length]!} n={i - lesson.cards.length + 1} onDone={(ok) => { if (ok) setRight(right + 1); go(i + 1); }} />
        )}
        {i >= total && (
          <>
            <section className="card" style={{ display: 'grid', gap: 'var(--space-2)', textAlign: 'center' }}>
              <span style={{ color: 'var(--success)', display: 'grid', placeItems: 'center' }}><Icon name="check" size={32} /></span>
              <h2 className="type-title" style={{ margin: 0 }}>{right === 3 ? 'ثلاثة من ثلاثة!' : right === 0 ? 'خلّصت الدرس' : <>صح <Num>{right}</Num> من <Num>3</Num></>}</h2>
              <p className="type-label" style={{ margin: 0 }}>{right === 3 ? 'فهمت الفكرة. الآن جرّبها بأسلوب الوزاري.' : 'ارجع للبطاقات إذا تحب، أو جرّب سؤالاً بأسلوب الوزاري وصحّح كل خطوة.'}</p>
            </section>
            {questions.length > 0 && (
              <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
                <h2 className="type-section" style={{ margin: 0 }}>الآن بأسلوب الوزاري، من الأسهل</h2>
                <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
                  {questions.map((q) => (
                    <Link key={q.id} to={`/q/${q.id}`} className="list-row" style={{ alignItems: 'center' }}>
                      <span style={{ flex: 1, display: 'grid', gap: 2 }}>
                        <MathText src={q.textMd.length > 90 ? q.textMd.slice(0, 90) + '…' : q.textMd} className="type-body" />
                        <span className="type-meta"><Marks n={q.marks} /></span>
                      </span>
                      <Icon name="chevron" size={18} />
                    </Link>
                  ))}
                </div>
              </section>
            )}
            <MethodNote m={method} />
            <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
              {next && <Link to={`/learn/t/${next.id}`} className="btn btn-primary btn-block">الدرس التالي: {next.name}</Link>}
              <button className="btn btn-secondary btn-block" onClick={() => go(0)}>أعد الدرس</button>
              <Link to={back} className="btn btn-ghost btn-block">كل الدروس</Link>
            </div>
          </>
        )}
      </div>
    </>
  );
}
