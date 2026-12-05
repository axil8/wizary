import { useEffect, useRef, useState } from 'react';
import { PIN_LENGTH, isValidPinShape, normalizePin, toLatinDigits } from '@wizary/shared';
import { api, ApiErr } from '../lib/api';
import { navigate } from '../lib/router';
import { refreshSession } from '../lib/session';
import { errorText } from '../lib/errors';
import { loadTurnstile, turnstileEnabled } from '../lib/turnstile';
import { AppBar, Num } from '../components/ui';
import { Icon } from '../components/Icon';

function mask(raw: string) {
  const n = normalizePin(toLatinDigits(raw)).slice(0, PIN_LENGTH);
  return n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5)}` : n;
}

export function Pin() {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiErr | null>(null);
  const [ts, setTs] = useState<string | undefined>();
  const tsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (tsRef.current) loadTurnstile(tsRef.current, setTs);
  }, []);
  const valid = isValidPinShape(normalizePin(value));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setErr(null);
    try {
      await api('/api/pin/redeem', { body: { pin: value, turnstileToken: ts } });
      await refreshSession();
      navigate('/home', { replace: true });
    } catch (x) {
      setErr(x as ApiErr);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AppBar title="رمز الاشتراك" back="/" />
      <form className="screen-inner" onSubmit={submit} style={{ display: 'grid', gap: 'var(--space-5)' }} noValidate>
        <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h1 className="type-title" style={{ margin: 0 }}>أدخل رمز الاشتراك</h1>
          <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}>
            تحصل على الرمز من مدرّسك. يعمل الرمز على جهازين كحد أقصى حتى نهاية امتحانات الدور الثالث (تشرين الثاني).
          </p>
        </div>
        <div className="field">
          <label htmlFor="pin" className="type-label">الرمز (<Num>10</Num> أحرف وأرقام)</label>
          <input
            id="pin"
            className="input num"
            dir="ltr"
            style={{ letterSpacing: '0.12em', textAlign: 'center', fontWeight: 600 }}
            value={value}
            onChange={(e) => { setValue(mask(e.target.value)); setErr(null); }}
            placeholder="XXXXX-XXXXX"
            autoComplete="one-time-code"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            inputMode="text"
            maxLength={11}
            aria-invalid={err ? true : undefined}
            aria-describedby={err ? 'pin-err' : undefined}
          />
          {err && (
            <p id="pin-err" className="field-error" role="alert" style={{ margin: 0 }}>{errorText(err)}</p>
          )}
        </div>
        {turnstileEnabled && <div ref={tsRef} />}
        <button className="btn btn-primary btn-block" disabled={!valid || busy || (turnstileEnabled && !ts)} type="submit">
          {busy ? 'جارٍ التحقق…' : (<><Icon name="key" /> فعّل الرمز</>)}
        </button>
        <p className="type-meta" style={{ margin: 0 }}>
          لا نطلب اسمك ولا رقم هاتفك. الرمز يرتبط بهذا الجهاز فقط.
        </p>
      </form>
    </>
  );
}
