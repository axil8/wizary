import { useState } from 'react';
import { api } from '../lib/api';
import { clearPrefs } from '../lib/companion';
import { clearQabool } from '../lib/qabool';
import { Link, navigate } from '../lib/router';
import { refreshSession, useSession } from '../lib/session';
import { AppBar, Footer, Num } from '../components/ui';
import { S } from '../lib/strings';
import { StudyChoiceRow } from './Welcome';
import { OfflineCard, clearLocalPractice } from '../modules/paper';
import { clearSeason } from '../modules/season';
import { ShareCard } from '../modules/family';
import { ShareLinks } from '../modules/share';
import { isoDate } from '@wizary/shared';

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)', paddingBlock: 'var(--space-3)' }}>
      <span className="type-label">{label}</span>
      <span className="type-body" style={{ fontWeight: 600 }}>{value}</span>
    </div>
  );
}

export function Settings() {
  const s = useSession();
  const [confirm, setConfirm] = useState<null | 'release' | 'delete'>(null);
  const [done, setDone] = useState<string | null>(null);

  async function run(kind: 'release' | 'delete') {
    await api(kind === 'release' ? '/api/device/release' : '/api/data/delete', { method: 'POST' });
    // Practice kept on the phone for airplane mode goes too, so nothing is sent back after the delete.
    if (kind === 'delete') clearLocalPractice();
    if (kind === 'delete') {
      clearPrefs();
      clearQabool();
      clearSeason();
    }
    setConfirm(null);
    setDone(kind === 'release' ? 'حرّرنا هذا الجهاز. تقدر تستعمل الرمز على جهاز آخر.' : 'حذفنا سجل تدريبك من هذا الجهاز.');
    await refreshSession();
  }

  return (
    <>
      <AppBar title="الإعدادات" back="/home" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-5)' }}>
        <StudyChoiceRow />
        <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h2 className="type-label" style={{ margin: 0 }}>الاشتراك</h2>
          <div className="card divided" style={{ paddingBlock: 0 }}>
            {!s && <div className="skeleton" style={{ blockSize: 48, marginBlock: 'var(--space-3)' }} />}
            {s?.session.kind === 'pin' && (
              <>
                <Row label="الحالة" value={<span className="badge badge-ok">مفعّل</span>} />
                <Row label="ينتهي في" value={<Num>{isoDate(s.session.expiresAt!)}</Num>} />
                <Row label="الأجهزة" value={<Num>{s.session.devicesUsed} / {s.maxDevices}</Num>} />
                <div style={{ paddingBlock: 'var(--space-3)' }}>
                  <Link to="/passes" className="btn btn-secondary btn-block">أضف مواد لاشتراكك</Link>
                </div>
              </>
            )}
            {s?.session.kind === 'free' && (
              <>
                <Row label="الحالة" value="تجربة مجانية" />
                <div style={{ paddingBlock: 'var(--space-3)', display: 'grid', gap: 'var(--space-2)' }}>
                  <Link to="/passes" className="btn btn-primary btn-block">اشترك بنفسك</Link>
                  <Link to="/pin" className="btn btn-ghost btn-block">عندي رمز اشتراك</Link>
                </div>
              </>
            )}
          </div>
        </section>

        <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h2 className="type-label" style={{ margin: 0 }}>هذا الجهاز</h2>
          <div className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
            <p className="type-meta" style={{ margin: 0 }}>
              لا نحفظ اسماً ولا رقم هاتف. نحفظ فقط تدريبك مربوطاً برمز عشوائي على هذا الجهاز.
            </p>
            {s?.session.kind === 'pin' && (
              <button className="btn btn-secondary btn-block" onClick={() => setConfirm('release')}>حرّر هذا الجهاز من الرمز</button>
            )}
            <button className="btn btn-secondary btn-block" style={{ color: 'var(--error)' }} onClick={() => setConfirm('delete')}>احذف سجل تدريبي</button>
            {done && <p className="type-label" role="status" style={{ margin: 0, color: 'var(--success)' }}>{done}</p>}
          </div>
        </section>

        <OfflineCard />

        <ShareCard />

        <ShareLinks />

        <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h2 className="type-section" style={{ margin: 0 }}>عن {S.appName}</h2>
          <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}>
            أداة تدريب مستقلة. الأسئلة المعلّمة «نموذج تجريبي» كتبناها للتجربة، وليست من امتحان سابق.
          </p>
          <Link to="/about" className="btn btn-ghost" style={{ justifySelf: 'start' }}>صفحة التعريف</Link>
        </section>
        <Footer />
      </div>

      {confirm && (
        <>
          <div className="sheet-scrim" onClick={() => setConfirm(null)} />
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
            <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
              <h2 id="confirm-title" className="type-title" style={{ margin: 0 }}>
                {confirm === 'release' ? 'تحرير هذا الجهاز؟' : 'حذف سجل التدريب؟'}
              </h2>
              <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}>
                {confirm === 'release'
                  ? 'يخرج هذا الجهاز من الاشتراك، وتقدر تدخل الرمز على جهاز آخر. تحتاج الرمز حتى ترجع.'
                  : 'تنحذف محاولاتك وأخطاؤك المحفوظة. لا يمكن التراجع.'}
              </p>
              <button className="btn btn-primary btn-block" style={confirm === 'delete' ? { background: 'var(--error)' } : undefined} onClick={() => run(confirm).then(() => confirm === 'release' && navigate('/home'))}>
                {confirm === 'release' ? 'حرّر الجهاز' : 'احذف'}
              </button>
              <button className="btn btn-ghost btn-block" onClick={() => setConfirm(null)}>إلغاء</button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
