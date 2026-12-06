// The student's side of the family card: make a link for a parent, share it, see when it was opened, stop it.
import './family.css';
import { useState } from 'react';
import { isoDate, type FamilyLinkCreated, type FamilyLinkStatus } from '@wizary/shared';
import { api, useApi, type ApiErr } from '../../lib/api';
import { useModuleOn } from '../../lib/modules';
import { errorText } from '../../lib/errors';
import { Icon } from '../../components/Icon';
import { Num } from '../../components/ui';

export function ShareCard() {
  const on = useModuleOn('family');
  if (!on) return null;
  return <ShareCardInner />;
}

function ShareCardInner() {
  const q = useApi<FamilyLinkStatus>('/api/family/link');
  const [fresh, setFresh] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const url = fresh ? `${location.origin}/family/${fresh}` : null;

  async function make() {
    setBusy(true); setErr(null); setMsg(null);
    try {
      const r = await api<FamilyLinkCreated>('/api/family/link', { method: 'POST' });
      setFresh(r.token);
      q.reload();
    } catch (e) { setErr(errorText(e as ApiErr)); } finally { setBusy(false); }
  }
  async function stop() {
    setBusy(true); setErr(null);
    try {
      await api('/api/family/link', { method: 'DELETE' });
      setFresh(null);
      setMsg('أوقفنا الرابط. من عنده الرابط لا يرى شيئاً بعد الآن.');
      q.reload();
    } catch (e) { setErr(errorText(e as ApiErr)); } finally { setBusy(false); }
  }
  async function share() {
    if (!url) return;
    const text = 'هذه بطاقة دراستي في وزاري: تعرض جهدي هذا الأسبوع.';
    try {
      if (navigator.share) await navigator.share({ title: 'بطاقة الأهل', text, url });
      else { await navigator.clipboard.writeText(url); setMsg('نسخنا الرابط. أرسله لأهلك.'); }
    } catch { /* closed the share sheet */ }
  }
  async function copy() {
    if (!url) return;
    try { await navigator.clipboard.writeText(url); setMsg('نسخنا الرابط.'); } catch { setMsg(null); }
  }

  const link = q.state === 'ready' ? q.data.link : null;
  return (
    <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <h2 className="type-label" style={{ margin: 0 }}>بطاقة الأهل</h2>
      <div className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <p className="type-body" style={{ margin: 0 }}>
          رابط تشاركه مع أهلك يعرض جهدك هذا الأسبوع: الأيام التي درست فيها، عدد الأسئلة، والأخطاء التي صحّحتها. لا يعرض درجة ولا ترتيباً، ولا يحتاج حساباً.
        </p>
        {q.state === 'loading' && <div className="skeleton" style={{ blockSize: 48 }} />}
        {q.state === 'error' && <p className="type-label" role="alert" style={{ margin: 0, color: 'var(--error)' }}>{errorText(q.error)}</p>}
        {url && (
          <div className="tint" style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <span className="type-meta">الرابط يظهر مرة واحدة. أرسله الآن:</span>
            <span className="num type-meta" style={{ wordBreak: 'break-all' }}>{url}</span>
            <div className="fam-two">
              <button className="btn btn-primary" onClick={share}>أرسل الرابط</button>
              <button className="btn btn-secondary" onClick={copy}><Icon name="copy" size={18} /> انسخ</button>
            </div>
          </div>
        )}
        {q.state === 'ready' && link && !url && (
          <p className="type-meta" style={{ margin: 0 }}>
            عندك رابط مفعّل منذ <Num>{isoDate(link.createdAt)}</Num>.{' '}
            {link.lastViewedAt ? <>آخر فتح للبطاقة: <Num>{isoDate(link.lastViewedAt)}</Num>.</> : 'لم تُفتح بعد.'}
          </p>
        )}
        {q.state === 'ready' && (
          <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
            {!url && (
              <button className="btn btn-primary btn-block" disabled={busy} onClick={make}>
                {link ? 'اعمل رابطاً جديداً (يتوقف القديم)' : 'اعمل رابطاً لأهلي'}
              </button>
            )}
            {link && <button className="btn btn-ghost btn-block" disabled={busy} onClick={stop}>أوقف الرابط</button>}
          </div>
        )}
        {msg && <p className="type-label" role="status" style={{ margin: 0, color: 'var(--success)' }}>{msg}</p>}
        {err && <p className="type-label" role="alert" style={{ margin: 0, color: 'var(--error)' }}>{err}</p>}
      </div>
    </section>
  );
}
