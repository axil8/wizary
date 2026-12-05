import { useState } from 'react';
import { PACK_PRICES_IQD, formatNumber, isoDate } from '@wizary/shared';
import { api, ApiErr, useApi } from '../lib/api';
import { Link } from '../lib/router';
import { errorText } from '../lib/errors';
import { Icon } from '../components/Icon';
import { AppBar, EmptyState, ErrorState, Footer, Num, SkeletonRows } from '../components/ui';

const SIZES = [25, 50, 100] as const;

export function Teachers() {
  const [size, setSize] = useState<(typeof SIZES)[number]>(25);
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiErr | null>(null);
  const [out, setOut] = useState<{ teacherLink: string; payUrl: string | null } | null>(null);

  async function buy() {
    setBusy(true);
    setErr(null);
    try {
      setOut(await api('/api/packs', { body: { size, teacherRef: label } }));
    } catch (e) {
      setErr(e as ApiErr);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AppBar title="للمدرّسين" back="/" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-5)' }}>
        <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h1 className="type-title" style={{ margin: 0 }}>حزم رموز لطلابك</h1>
          <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}>
            اشترِ حزمة رموز ووزّعها على طلابك. كل رمز يعمل على جهازين حتى نهاية امتحانات الدور الثالث (تشرين الثاني). تشوف أي رمز تفعّل، بدون أسماء الطلاب.
          </p>
        </section>
        {!out && (
          <>
            <div className="card divided" style={{ paddingBlock: 0 }} role="radiogroup" aria-label="حجم الحزمة">
              {SIZES.map((n) => (
                <label key={n} style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', paddingBlock: 'var(--space-3)', cursor: 'pointer' }}>
                  <span style={{ flex: 1, display: 'grid' }}>
                    <span className="type-section"><Num>{n}</Num> رمزاً</span>
                    <span className="type-meta"><Num>{formatNumber(PACK_PRICES_IQD[n] / n)}</Num> دينار للرمز</span>
                  </span>
                  <span className="type-section num">{formatNumber(PACK_PRICES_IQD[n])} <span className="type-meta">د.ع</span></span>
                  <input type="radio" name="size" checked={size === n} onChange={() => setSize(n)} style={{ inlineSize: 20, blockSize: 20, accentColor: 'var(--accent)' }} />
                </label>
              ))}
            </div>
            <div className="field">
              <label htmlFor="label" className="type-label">اسم للحزمة يظهر لك فقط (اختياري)</label>
              <input id="label" className="input" style={{ fontSize: 'var(--text-16)' }} value={label} onChange={(e) => setLabel(e.target.value)} maxLength={40} placeholder="مثلاً: شعبة أ" />
              <span className="type-meta">لا تكتب أسماء طلاب أو أرقام هواتف.</span>
            </div>
            {err && <p className="field-error" role="alert" style={{ margin: 0 }}>{errorText(err)}</p>}
            <button className="btn btn-primary btn-block" disabled={busy} onClick={buy}>{busy ? 'جارٍ التجهيز…' : 'اشترِ الحزمة'}</button>
          </>
        )}
        {out && (
          <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
            <h2 className="type-section" style={{ margin: 0 }}>احفظ هذا الرابط</h2>
            <p className="type-body" style={{ margin: 0 }}>هذا رابطك الخاص لرؤية رموز الحزمة. من يملك الرابط يشوف الرموز، فلا تنشره.</p>
            <code className="num tint" style={{ wordBreak: 'break-all', fontSize: 'var(--text-13)' }}>{location.origin + out.teacherLink}</code>
            {out.payUrl ? (
              <a className="btn btn-primary btn-block" href={out.payUrl}>ادفع عبر wayl</a>
            ) : (
              <p className="type-label" style={{ margin: 0 }} role="status">الدفع الإلكتروني غير مفعّل بعد. تواصل معنا لإتمام الدفع، وتتفعّل الرموز بعدها.</p>
            )}
            <Link to={out.teacherLink} className="btn btn-secondary btn-block">افتح صفحة الحزمة</Link>
          </section>
        )}
        <Footer />
      </div>
    </>
  );
}

interface PackView {
  pack: { label: string; size: number; priceIqd: number; status: 'pending' | 'paid' | 'cancelled'; createdAt: number; paidAt: number | null };
  activated: number;
  pins: { code: string | null; activated: boolean; devices: number; status: string }[];
}

export function TeacherPack({ token }: { token: string }) {
  const q = useApi<PackView>(`/api/teacher/${encodeURIComponent(token)}`);
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (text: string, key: string) => {
    await navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };
  return (
    <>
      <AppBar title="حزمة الرموز" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {q.state === 'loading' && <SkeletonRows rows={6} />}
        {q.state === 'error' && (q.error.status === 404 ? <EmptyState icon="key" title="الرابط غير صحيح" body="تأكد أنك نسخت الرابط كاملاً." /> : <ErrorState error={q.error} onRetry={q.reload} />)}
        {q.state === 'ready' && (
          <>
            <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
                <h1 className="type-title" style={{ margin: 0, flex: 1 }}>{q.data.pack.label}</h1>
                <span className={`badge ${q.data.pack.status === 'paid' ? 'badge-ok' : 'badge-sample'}`}>{q.data.pack.status === 'paid' ? 'مدفوعة' : 'بانتظار الدفع'}</span>
              </div>
              <div className="tally num">{q.data.activated}<small>/ {q.data.pack.size}</small></div>
              <span className="type-label">رموز مفعّلة · أُنشئت <Num>{isoDate(q.data.pack.createdAt)}</Num></span>
            </section>
            {q.data.pack.status !== 'paid' ? (
              <EmptyState icon="clock" title="تظهر الرموز بعد الدفع" body="إذا دفعت للتو، انتظر دقيقة وحدّث الصفحة." action={<button className="btn btn-secondary" onClick={q.reload}><Icon name="refresh" /> تحديث</button>} />
            ) : (
              <>
                <button className="btn btn-secondary btn-block" onClick={() => copy(q.data.pins.map((p) => p.code).join('\n'), 'all')}>
                  <Icon name="copy" /> {copied === 'all' ? 'نسخناها' : 'انسخ كل الرموز'}
                </button>
                <ol className="card divided" style={{ listStyle: 'none', margin: 0, paddingBlock: 0 }}>
                  {q.data.pins.map((p, i) => (
                    <li key={i} style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', paddingBlock: 'var(--space-2)' }}>
                      <span className="type-meta num" style={{ minInlineSize: 24 }}>{i + 1}</span>
                      <code className="num" style={{ flex: 1, fontSize: 'var(--text-16)', fontWeight: 600, letterSpacing: '0.06em', textAlign: 'start' }}>{p.code}</code>
                      {p.activated && <span className="badge badge-ok">مفعّل · <Num>{p.devices}</Num></span>}
                      <button className="icon-btn" aria-label="نسخ الرمز" onClick={() => p.code && copy(p.code, String(i))}>
                        <Icon name={copied === String(i) ? 'check' : 'copy'} size={18} />
                      </button>
                    </li>
                  ))}
                </ol>
              </>
            )}
            <p className="type-meta" style={{ margin: 0 }}>لا نعرض أسماء الطلاب لأننا لا نحفظها. «مفعّل · 2» يعني أن الرمز مستخدم على جهازين.</p>
          </>
        )}
        <Footer />
      </div>
    </>
  );
}
