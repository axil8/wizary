// Z29 /cards: today's flashcards from the lessons. Tap to flip, then say if you knew it. Missed cards come back
// tomorrow, known ones later and later (Leitner boxes). All on the phone; the server only lists the cards.
import { useMemo, useState } from 'react';
import { pickDailyCards } from '@wizary/shared';
import { useApi } from '../../lib/api';
import { Link } from '../../lib/router';
import { readChoice } from '../../lib/study';
import { MathText } from '../../components/Math';
import { Icon } from '../../components/Icon';
import { AppBar, EmptyState, ErrorState, Num, SampleBadge, SkeletonRows } from '../../components/ui';
import { answerCard, cardStates, doneLessons, streak, today } from './store';
import './learn.css';

interface Card { id: string; topicId: string; topicName: string; examSubjectId: string; frontMd: string; backMd: string; draft: boolean }

export function CardsScreen() {
  const exams = readChoice()?.subjects ?? [];
  const d = useApi<{ cards: Card[] }>(`/api/cards${exams.length ? `?exams=${exams.map(encodeURIComponent).join(',')}` : ''}`);
  const deck = useMemo(() => {
    if (d.state !== 'ready') return [];
    const ids = pickDailyCards(d.data.cards, cardStates(), new Set(Object.keys(doneLessons())), today());
    const by = new Map(d.data.cards.map((c) => [c.id, c]));
    return ids.map((id) => by.get(id)!);
  }, [d.state, d.state === 'ready' ? d.data : null]);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knew, setKnew] = useState(0);
  const card = deck[i];
  const answer = (ok: boolean) => {
    answerCard(card!.id, ok);
    if (ok) setKnew(knew + 1);
    setFlipped(false);
    setI(i + 1);
  };
  return (
    <>
      <AppBar title="بطاقات اليوم" back="/learn" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {d.state === 'loading' && <SkeletonRows rows={2} />}
        {d.state === 'error' && <ErrorState error={d.error} onRetry={d.reload} />}
        {d.state === 'ready' && d.data.cards.length === 0 && (
          <EmptyState icon="book" title="البطاقات تجي من الدروس" body="دروس موادك قيد التحضير، ولما تجهز تجيك بطاقاتها هنا. لحد ذاك، تدرّب على الأسئلة." action={<Link to="/bank" className="btn btn-secondary">افتح البنك</Link>} />
        )}
        {d.state === 'ready' && d.data.cards.length > 0 && deck.length === 0 && (
          <EmptyState icon="check" title="ما عندك بطاقات اليوم" body="البطاقات التي عرفتها ترجع بعد أيام. افتح درساً جديداً لتجيك بطاقاته." action={<Link to="/learn" className="btn btn-secondary">الدروس</Link>} />
        )}
        {card && (
          <>
            <div className="lesson-dots" aria-hidden>{deck.map((_, k) => <i key={k} data-on={k <= i ? '' : undefined} />)}</div>
            <span className="type-label" style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>{card.topicName} {card.draft && <SampleBadge />}</span>
            <button className="flip" data-flipped={flipped ? '' : undefined} onClick={() => setFlipped(!flipped)} aria-label={flipped ? 'الوجه الأمامي' : 'اقلب البطاقة'}
              style={{ all: 'unset', display: 'block', cursor: 'pointer' }}>
              <div className="flip-inner">
                <div className="card flip-face"><MathText src={card.frontMd} className="type-title" /></div>
                <div className="card flip-face flip-back" style={{ background: 'var(--accent-tint)' }}><MathText src={card.backMd} className="type-title" /></div>
              </div>
            </button>
            {flipped ? (
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => answer(false)}>ما عرفتها</button>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => answer(true)}>عرفتها</button>
              </div>
            ) : (
              <p className="type-label" style={{ margin: 0, textAlign: 'center' }}>فكّر بالجواب، ثم اضغط البطاقة لتقلبها.</p>
            )}
          </>
        )}
        {d.state === 'ready' && deck.length > 0 && !card && (
          <section className="card" style={{ display: 'grid', gap: 'var(--space-2)', textAlign: 'center' }}>
            <span style={{ color: 'var(--success)', display: 'grid', placeItems: 'center' }}><Icon name="check" size={32} /></span>
            <h2 className="type-title" style={{ margin: 0 }}>عرفت <Num>{knew}</Num> من <Num>{deck.length}</Num></h2>
            <p className="type-label" style={{ margin: 0 }}>اللي ما عرفتها ترجع بكرة. سلسلتك: <Num>{streak()}</Num> {streak() === 1 ? 'يوم' : 'أيام'}، ويوم راحة واحد ما يكسرها.</p>
            <Link to="/learn" className="btn btn-primary btn-block">رجوع للدروس</Link>
          </section>
        )}
      </div>
    </>
  );
}
