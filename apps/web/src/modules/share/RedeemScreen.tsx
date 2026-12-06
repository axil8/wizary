// /r/<code> (module referral, Z26): a friend's link. Says what the gift is, takes it in one tap, then starts.
import { useState } from 'react';
import { PRODUCT_NAME, REFERRAL, normalizeReferralCode, type ReferralStatus } from '@wizary/shared';
import { useApi } from '../../lib/api';
import { Link } from '../../lib/router';
import { AppBar, ErrorState, Footer, Markings } from '../../components/ui';
import { CodeEntry } from './CodeEntry';
import './share.css';

export function RedeemScreen({ code }: { code: string }) {
  const q = useApi<ReferralStatus>('/api/referral');
  const clean = normalizeReferralCode(code) ?? '';
  const [taken, setTaken] = useState(false);
  const offer = q.state === 'ready' && q.data.open && !q.data.pin && !q.data.usedCode && !!clean;
  return (
    <>
      <AppBar title="دعوة من صديق" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <h1 className="type-section" style={{ margin: 0 }}>صديقك يدعوك إلى {PRODUCT_NAME}</h1>
          <p className="type-body" style={{ margin: 0 }}>
            تحل أسئلة الوزاري وتصحّح حلّك خطوة بخطوة، مجاناً وبلا حساب.
            {q.state === 'ready' && q.data.open && !q.data.pin && !q.data.usedCode && <> ومع رمز صديقك تأخذ <Markings n={REFERRAL.inviteeBonus} /> بالصورة فوق المجانية.</>}
          </p>
          {q.state === 'loading' && <div className="skeleton" style={{ blockSize: 120 }} />}
          {q.state === 'error' && <ErrorState error={q.error} onRetry={q.reload} />}
          {(offer || taken) && <CodeEntry initial={clean} primary cta={`خذ ${REFERRAL.inviteeBonus} تصحيحات مجانية`} onDone={() => setTaken(true)} />}
          {q.state === 'ready' && q.data.usedCode && !taken && <p className="type-meta" style={{ margin: 0 }}>أدخلت رمز دعوة على هذا الجهاز من قبل. الرمز يُستعمل مرة واحدة لكل جهاز.</p>}
        </section>
        <Link className={`btn btn-block ${offer && !taken ? 'btn-secondary' : 'btn-primary'}`} to="/start">{offer && !taken ? 'ابدأ بدون الهدية' : 'ابدأ'}</Link>
        <Footer />
      </div>
    </>
  );
}
