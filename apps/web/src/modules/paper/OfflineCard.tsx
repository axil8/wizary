// "بدون نت": save a subject's bank and worked solutions on the phone for airplane mode, see what is saved,
// and send answers made offline. Lives in Settings; the weekly paper saves its own subject by itself.
import { useEffect, useState } from 'react';
import type { ExamSubject } from '@wizary/shared';
import { useApi } from '../../lib/api';
import { useModuleOn } from '../../lib/modules';
import { mySubjects } from '../../lib/study';
import { Icon } from '../../components/Icon';
import { Num, Questions } from '../../components/ui';
import { flushOutbox, listPacks, onPacksChange, outbox, removePack, savePack } from './store';

const when = (ms: number) => new Date(ms).toLocaleString('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Baghdad' });

export function OfflineCard() {
  return useModuleOn('weekly_paper') ? <OfflineCardBody /> : null;
}

function OfflineCardBody() {
  const exams = useApi<{ exams: (ExamSubject & { questionCount: number })[] }>('/api/exams');
  const [, bump] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => onPacksChange(() => bump((n) => n + 1)), []);
  const saved = listPacks();
  const pending = outbox().length;
  const offered = mySubjects((exams.data?.exams ?? []).filter((e) => e.live && e.questionCount > 0));
  const rows = [...offered, ...saved.filter((p) => !offered.some((e) => e.id === p.exam)).map((p) => ({ id: p.exam, nameAr: p.nameAr, questionCount: p.count }))];

  const save = async (id: string) => {
    setBusy(id);
    setFailed(null);
    try { await savePack(id); } catch { setFailed(id); }
    setBusy(null);
  };

  return (
    <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }} aria-labelledby="offline-h">
      <h2 id="offline-h" className="type-section" style={{ margin: 0 }}>بدون نت</h2>
      <p className="type-meta" style={{ margin: 0 }}>نزّل المادة مرة وحدة، وبعدها الأسئلة والحلول والتصحيح الذاتي وورقة الأسبوع تشتغل حتى بوضع الطيران.</p>
      {exams.state === 'loading' && rows.length === 0 && <div className="skeleton" style={{ blockSize: 48 }} />}
      {exams.state === 'error' && rows.length === 0 && <p className="type-meta" style={{ margin: 0 }}>ما في اتصال، وما في مادة محفوظة على هذا الجهاز بعد.</p>}
      {exams.state === 'ready' && rows.length === 0 && <p className="type-meta" style={{ margin: 0 }}>ما في مواد فيها أسئلة بعد.</p>}
      {rows.length > 0 && (
        <ul className="divided" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {rows.map((e) => {
            const p = saved.find((x) => x.exam === e.id);
            return (
              <li key={e.id} style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', paddingBlock: 'var(--space-2)' }}>
                <div style={{ flex: 1, display: 'grid', gap: 2 }}>
                  <span className="type-body">{e.nameAr}</span>
                  <span className="type-meta">
                    {p ? <>محفوظة · <Questions n={p.count} /> · آخر تحديث {when(p.savedAt)}</> : <><Questions n={e.questionCount} /> · غير محفوظة</>}
                  </span>
                  {failed === e.id && <span className="type-meta" role="alert" style={{ color: 'var(--error)' }}>ما قدرنا ننزّلها. تأكد من الاتصال.</span>}
                </div>
                <button className="btn btn-secondary" disabled={busy !== null} onClick={() => void save(e.id)} style={{ minBlockSize: 44 }}>
                  {busy === e.id ? 'ننزّل…' : p ? <><Icon name="refresh" size={16} /> حدّث</> : 'احفظ'}
                </button>
                {p && (
                  <button className="icon-btn" aria-label={`احذف ${e.nameAr} من الجهاز`} onClick={() => void removePack(e.id)}>
                    <Icon name="x" size={18} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {pending > 0 && (
        <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
          <span className="type-meta" style={{ flex: 1 }}>عندك <Num>{pending}</Num> تصحيح محفوظ على الجهاز ينتظر الاتصال.</span>
          <button className="btn btn-ghost" onClick={() => void flushOutbox()}>أرسل الآن</button>
        </div>
      )}
    </section>
  );
}
