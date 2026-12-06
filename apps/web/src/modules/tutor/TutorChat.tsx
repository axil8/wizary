// The Socratic tutor (Z28), module `tutor`: off by default and also needs TUTOR_LIVE=1 on the server.
// It asks one question at a time and never hands over the answer while the solution is locked (the server
// checks every reply). The student's "just tell me" is the stored hint ladder right above it: no AI.
import { useState } from 'react';
import type { QuestionDetail } from '@wizary/shared';
import { api, ApiErr } from '../../lib/api';
import { errorText } from '../../lib/errors';
import { Link } from '../../lib/router';
import { useSession } from '../../lib/session';
import { MathText } from '../../components/Math';
import { Icon } from '../../components/Icon';
import { Num } from '../../components/ui';

interface Turn { role: 'user' | 'assistant'; text: string }
interface Reply { reply: string; offTopic: boolean; guarded: boolean; asks: boolean; solutionUnlocked: boolean; leftToday: number }

export function TutorChat({ q }: { q: QuestionDetail }) {
  const session = useSession();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiErr | null>(null);
  const [left, setLeft] = useState<number | null>(null);

  if (!session) return null; // until we know who this is, show nothing rather than the wrong card
  if (session.session.kind !== 'pin') {
    return (
      <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }} aria-labelledby="tutor-title">
        <h2 id="tutor-title" className="type-section" style={{ margin: 0 }}>فكّر مع المعلّم</h2>
        <p className="type-meta" style={{ margin: 0 }}>معلّم يسألك سؤالاً بعد سؤال حتى توصل للحل بنفسك. متاح للمشتركين.</p>
        <Link to="/pin" className="btn btn-secondary">أدخل رمز الاشتراك</Link>
      </section>
    );
  }

  async function send() {
    const message = text.trim();
    if (!message || busy) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await api<Reply>('/api/tutor', { body: { questionId: q.id, message, history: turns.slice(-6) } });
      setTurns((t) => [...t, { role: 'user', text: message }, { role: 'assistant', text: r.reply }]);
      setLeft(r.leftToday);
      setText('');
    } catch (e) {
      setErr(e instanceof ApiErr ? e : new ApiErr(0, 'network'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }} aria-labelledby="tutor-title">
      <div style={{ display: 'grid', gap: 'var(--space-1)' }}>
        <h2 id="tutor-title" className="type-section" style={{ margin: 0 }}>فكّر مع المعلّم</h2>
        <p className="type-meta" style={{ margin: 0 }}>يسألك ولا يعطيك الجواب. اكتب له شنو جرّبت أو وين وقفت.</p>
      </div>

      {turns.length > 0 && (
        <ol aria-live="polite" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-2)' }}>
          {turns.map((t, i) => (
            <li
              key={i}
              className={t.role === 'assistant' ? 'tint' : undefined}
              style={{
                justifySelf: t.role === 'user' ? 'start' : 'end',
                maxInlineSize: '88%',
                ...(t.role === 'user' ? { background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', padding: 'var(--space-3)' } : {}),
              }}
            >
              <MathText src={t.text} className="type-body" />
            </li>
          ))}
        </ol>
      )}

      <form
        style={{ display: 'grid', gap: 'var(--space-2)' }}
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <label className="field">
          <span className="type-label">{turns.length ? 'جوابك' : 'شنو جرّبت لحد الآن؟'}</span>
          <textarea
            className="input"
            rows={2}
            maxLength={500}
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{ paddingBlock: 'var(--space-2)', fontSize: 'var(--text-16)', resize: 'vertical' }}
          />
        </label>
        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" type="submit" disabled={busy || !text.trim()} style={{ flex: 1 }}>
            <Icon name="chat" /> {busy ? 'لحظة…' : 'أرسل'}
          </button>
        </div>
      </form>

      {err && <p className="field-error" role="alert" style={{ margin: 0 }}>{errorText(err)}</p>}
      {left !== null && left <= 5 && (
        <p className="type-meta" style={{ margin: 0 }} role="status">
          باقي لك اليوم <Num>{Math.max(0, left)}</Num> رسائل.
        </p>
      )}
    </section>
  );
}
