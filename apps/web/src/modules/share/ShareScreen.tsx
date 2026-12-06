// /share (module share_cards, Z26): the student's week as a name-free picture they can send. Drawn on the
// phone from GET /api/share/week; nothing about the picture is sent to us.
import { useEffect, useRef, useState } from 'react';
import { marksAr, questionsAr, shareCardText, type ReferralStatus, type ShareWeek } from '@wizary/shared';
import { useApi } from '../../lib/api';
import { useModuleOn } from '../../lib/modules';
import { Link } from '../../lib/router';
import { AppBar, EmptyState, ErrorState } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { CARD_H, CARD_W, canvasBlob, drawCard } from './card';
import './share.css';

/** "marks" or "questions" without the number: the hero shows the number. */
const label = (n: number, f: (n: number) => string) => f(n).replace(/^\d+\s/, '');

export function ShareScreen() {
  const q = useApi<ShareWeek>('/api/share/week');
  const referralOn = useModuleOn('referral');
  const ref = useApi<ReferralStatus>(referralOn ? '/api/referral' : null);
  const code = referralOn && ref.state === 'ready' && ref.data.open ? ref.data.code : null;
  const [withCode, setWithCode] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState<string | null>(null);

  const text = q.state === 'ready' ? shareCardText(q.data) : null;
  const week = q.state === 'ready' ? q.data : null;

  useEffect(() => {
    if (!text || !week || !canvas.current) return;
    let alive = true;
    const hero = week.recovered > 0 ? `+${week.recovered}` : String(week.questions);
    const inSubject = week.subjectAr ? ` في ${week.subjectAr}` : '';
    const heroLabel = week.recovered > 0 ? `${label(week.recovered, marksAr)} استرجعتها${inSubject}` : `${label(week.questions, questionsAr)} حللتها${inSubject}`;
    void drawCard(canvas.current, { text, hero, heroLabel, code: withCode ? code : null, host: location.host }).then(async () => {
      if (!alive || !canvas.current) return;
      const blob = await canvasBlob(canvas.current);
      setUrl((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(blob); });
    });
    return () => { alive = false; };
  }, [text?.headline, text?.detail, text?.when, withCode, code]); // eslint-disable-line react-hooks/exhaustive-deps

  async function send() {
    if (!canvas.current) return;
    setMsg(null);
    const blob = await canvasBlob(canvas.current);
    const file = new File([blob], 'week.png', { type: 'image/png' });
    try {
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; }
    } catch { return; /* closed the share sheet */ }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'week.png';
    a.click();
    setMsg('حفظنا الصورة على جهازك. أرسلها من المعرض.');
  }

  return (
    <>
      <AppBar title="شارك أسبوعك" back="/home" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {q.state === 'loading' && <div className="skeleton share-preview" aria-label="نحضّر البطاقة" />}
        {q.state === 'error' && <ErrorState error={q.error} onRetry={q.reload} />}
        {q.state === 'ready' && !text && (
          <EmptyState
            icon="image"
            title="ما عندك بطاقة هذا الأسبوع بعد"
            body="حلّ سؤالاً واحداً وصحّحه، وتظهر هنا صورة لأسبوعك ترسلها لأصدقائك."
            action={<Link className="btn btn-primary" to="/bank">افتح البنك</Link>}
          />
        )}
        <canvas ref={canvas} width={CARD_W} height={CARD_H} hidden />
        {text && (
          <>
            {url ? <img className="share-preview" src={url} alt={`${text.headline}. ${text.detail}`} /> : <div className="skeleton share-preview" />}
            <p className="type-meta" style={{ margin: 0 }}>
              الصورة لا تحمل اسمك ولا درجتك من 100: فقط ما أنجزته هذا الأسبوع.
            </p>
            {code && (
              <label className="share-check">
                <input type="checkbox" checked={withCode} onChange={(e) => setWithCode(e.target.checked)} />
                <span className="type-body">أضف رمز الدعوة <span className="num">{code}</span> ليأخذ صديقك تصحيحات مجانية</span>
              </label>
            )}
            <button className="btn btn-primary btn-block" onClick={send} disabled={!url}>
              <Icon name="image" size={20} /> أرسل الصورة
            </button>
            {msg && <p className="type-label" role="status" style={{ margin: 0, color: 'var(--success)' }}>{msg}</p>}
          </>
        )}
      </div>
    </>
  );
}
