// Entering a friend's code (Z26). One code per device, ever.
import { useState } from 'react';
import { REFERRAL, normalizeReferralCode } from '@wizary/shared';
import { api, type ApiErr } from '../../lib/api';
import { errorText } from '../../lib/errors';
import { Markings } from '../../components/ui';

export function CodeEntry({ initial = '', cta = 'أدخل الرمز', primary = false, onDone }: { initial?: string; cta?: string; primary?: boolean; onDone: (bonusLeft: number) => void }) {
  const [code, setCode] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<number | null>(null);
  const valid = normalizeReferralCode(code) !== null;

  async function redeem() {
    setBusy(true); setErr(null);
    try {
      const r = await api<{ ok: true; bonusLeft: number }>('/api/referral/redeem', { body: { code } });
      setDone(r.bonusLeft);
      onDone(r.bonusLeft);
    } catch (e) { setErr(errorText(e as ApiErr)); } finally { setBusy(false); }
  }

  if (done !== null) {
    return <p className="type-body tint" role="status" style={{ margin: 0 }}>تمّ. صار عندك <Markings n={done} /> إضافية.</p>;
  }
  return (
    <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <label className="type-label" htmlFor="ref-code">عندك رمز من صديق؟</label>
      <input
        id="ref-code" className="input num" dir="ltr" inputMode="text" autoCapitalize="characters" autoComplete="off" spellCheck={false}
        maxLength={REFERRAL.codeLength + 2} placeholder="ABC234" value={code} onChange={(e) => setCode(e.target.value)}
      />
      <button className={`btn btn-block ${primary ? 'btn-primary' : 'btn-secondary'}`} disabled={busy || !valid} onClick={redeem}>{cta}</button>
      {err && <p className="type-label" role="alert" style={{ margin: 0, color: 'var(--error)' }}>{err}</p>}
    </section>
  );
}
