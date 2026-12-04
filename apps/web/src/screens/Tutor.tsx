import { useState } from 'react';
import type { QuestionDetail } from '@wizary/shared';
import { api, ApiErr } from '../lib/api';
import { errorText } from '../lib/errors';
import { MathText } from '../components/Math';
import { Icon } from '../components/Icon';

type Turn = { role: 'user' | 'assistant'; text: string };

/** "Ask why": a short chat tied to this one question. History lives only in this sheet. */
export function TutorSheet({ q, onClose }: { q: QuestionDetail; onClose: () => void }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiErr | null>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = msg.trim();
    if (!text || busy) return;
    setBusy(true);
    setErr(null);
    const history = turns.slice(-6);
    setTurns((t) => [...t, { role: 'user', text }]);
    setMsg('');
    try {
      const r = await api<{ reply: string }>('/api/tutor', { body: { questionId: q.id, message: text, history } });
      setTurns((t) => [...t, { role: 'assistant', text: r.reply }]);
    } catch (x) {
      setErr(x as ApiErr);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="sheet-scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="tutor-title">
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <h2 id="tutor-title" className="type-title" style={{ margin: 0, flex: 1 }}>اسأل عن هذا السؤال</h2>
            <button className="icon-btn" onClick={onClose} aria-label="إغلاق"><Icon name="x" /></button>
          </div>
          <p className="type-meta" style={{ margin: 0 }}>يجاوب عن هذا السؤال وحلّه فقط.</p>
          <div style={{ display: 'grid', gap: 'var(--space-2)' }} aria-live="polite">
            {turns.length === 0 && (
              <p className="type-label" style={{ margin: 0 }}>مثلاً: «ليش نقلب إشارة التباين؟» أو «من وين جت الخطوة الثانية؟»</p>
            )}
            {turns.map((t, i) => (
              <div key={i} className={t.role === 'assistant' ? 'tint' : 'card'} style={{ padding: 'var(--space-3)', justifySelf: t.role === 'user' ? 'start' : 'stretch' }}>
                <MathText src={t.text} className="type-body" />
              </div>
            ))}
            {busy && <div className="skeleton" style={{ blockSize: 48, borderRadius: 'var(--radius-md)' }} />}
            {err && <p className="field-error" role="alert" style={{ margin: 0 }}>{errorText(err)}</p>}
          </div>
          <form onSubmit={send} style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <input className="input" style={{ fontSize: 'var(--text-16)' }} value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={500} placeholder="اكتب سؤالك" aria-label="سؤالك" />
            <button className="btn btn-primary" disabled={!msg.trim() || busy} type="submit">أرسل</button>
          </form>
        </div>
      </div>
    </>
  );
}
