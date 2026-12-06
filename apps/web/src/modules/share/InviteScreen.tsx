// /invite (module referral, Z26): the student's code for friends, who entered it, the extras left, and a box
// to enter a friend's code. Extras are photo markings, so the screen says so plainly while those are off.
import { useState } from 'react';
import { PRODUCT_NAME, REFERRAL, type ReferralStatus } from '@wizary/shared';
import { api, useApi, type ApiErr } from '../../lib/api';
import { errorText } from '../../lib/errors';
import { AppBar, EmptyState, ErrorState, Markings, Num } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { CodeEntry } from './CodeEntry';
import './share.css';

export function InviteScreen() {
  const q = useApi<ReferralStatus>('/api/referral');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function make() {
    setBusy(true); setErr(null);
    try { await api('/api/referral/code', { method: 'POST' }); q.reload(); } catch (e) { setErr(errorText(e as ApiErr)); } finally { setBusy(false); }
  }
  const link = (code: string) => `${location.origin}/r/${code}`;
  async function share(code: string) {
    const text = `جرّب ${PRODUCT_NAME}: يصحّح حلّك خطوة بخطوة. ادخل برمزي ${code} وتأخذ ${REFERRAL.inviteeBonus} تصحيحات بالصورة مجاناً.`;
    try {
      if (navigator.share) await navigator.share({ text, url: link(code) });
      else { await navigator.clipboard.writeText(`${text} ${link(code)}`); setMsg('نسخنا الرسالة. أرسلها لصديقك.'); }
    } catch { /* closed the share sheet */ }
  }
  async function copy(code: string) {
    try { await navigator.clipboard.writeText(link(code)); setMsg('نسخنا الرابط.'); } catch { setMsg(null); }
  }

  return (
    <>
      <AppBar title="ادعُ صديقاً" back="/settings" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {q.state === 'loading' && <><div className="skeleton" style={{ blockSize: 160 }} /><div className="skeleton" style={{ blockSize: 96 }} /></>}
        {q.state === 'error' && <ErrorState error={q.error} onRetry={q.reload} />}
        {q.state === 'ready' && !q.data.open && (
          <EmptyState icon="camera" title="رمز الدعوة يفتح مع التصحيح بالصورة" body="الهدية تصحيحات بالصورة، وهذه غير مفتوحة بعد. التصحيح الذاتي مجاني للجميع الآن، فأرسل التطبيق لصديقك بدون رمز." />
        )}
        {q.state === 'ready' && q.data.open && (() => {
          const s = q.data;
          return (
            <>
              <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
                <p className="type-body" style={{ margin: 0 }}>
                  أعطِ رمزك لصديق. يأخذ <Markings n={REFERRAL.inviteeBonus} /> مجاناً عندما يدخله
                  {s.pin ? '.' : <>، وتأخذ أنت <Markings n={REFERRAL.holderBonus} /> بعد أن يحل أول سؤال، حتى <Num>{REFERRAL.holderRewardsMax}</Num> أصدقاء.</>}
                </p>
                {s.code ? (
                  <>
                    <div className="tint share-code num" aria-label={`رمزك ${s.code.split('').join(' ')}`}>{s.code}</div>
                    <div className="share-two">
                      <button className="btn btn-primary" onClick={() => share(s.code!)}>أرسل لصديق</button>
                      <button className="btn btn-secondary" onClick={() => copy(s.code!)}><Icon name="copy" size={18} /> انسخ الرابط</button>
                    </div>
                  </>
                ) : (
                  <button className="btn btn-primary btn-block" disabled={busy} onClick={make}>اعمل رمزي</button>
                )}
                {msg && <p className="type-label" role="status" style={{ margin: 0, color: 'var(--success)' }}>{msg}</p>}
                {err && <p className="type-label" role="alert" style={{ margin: 0, color: 'var(--error)' }}>{err}</p>}
              </section>
              {s.code && (
                <section className="share-stats" aria-label="دعواتك">
                  <div><span className="type-meta">أصدقاء أدخلوا رمزك</span><span className="type-value num">{s.friends}</span></div>
                  <div><span className="type-meta">حلّوا أول سؤال</span><span className="type-value"><Num>{s.rewarded}</Num> من <Num>{REFERRAL.holderRewardsMax}</Num></span></div>
                </section>
              )}
              {!s.pin && (
                <p className="type-body" style={{ margin: 0 }}>
                  {s.bonusLeft > 0 ? <>عندك <Markings n={s.bonusLeft} /> إضافية، تُستعمل بعد تصحيحات اليوم المجانية.</> : 'ما عندك تصحيحات إضافية الآن.'}
                </p>
              )}
              {s.pin && <p className="type-meta" style={{ margin: 0 }}>عندك اشتراك، فتصحيحاتك محسوبة فيه. صديقك يأخذ هديته كاملة.</p>}
              {!s.pin && !s.usedCode && <CodeEntry onDone={q.reload} />}
            </>
          );
        })()}
      </div>
    </>
  );
}
