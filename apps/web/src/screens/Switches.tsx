// Internal: Zaid's switches (ZF). Every module, every grade 1-12 (Z23) and exam subject, on or off, from his phone.
// Same admin token as /review (sessionStorage only). A change applies on the student's next screen load.
import { useCallback, useEffect, useState } from 'react';
import { gradeLabel, type Stage } from '@wizary/shared';
import { api, ApiErr } from '../lib/api';
import { refreshModules } from '../lib/modules';
import { Link } from '../lib/router';
import { Icon } from '../components/Icon';
import { AppBar, ErrorState, Num, SkeletonRows } from '../components/ui';

interface Mod { id: string; nameAr: string; descAr: string; defaultOn: boolean; switchOn: boolean; changed: boolean; needsEnv: string | null; envReady: boolean; on: boolean }
interface Subj { id: string; stage: Stage; branch: string; nameAr: string; on: boolean; questions: number }
interface Page { modules: Mod[]; stages: { stage: Stage; on: boolean; ministerial: boolean }[]; subjects: Subj[]; log: { key: string; on: boolean; at: number; by: string }[] }

const BRANCH_AR: Record<string, string> = { scientific: 'العلمي', literary: 'الأدبي', general: '' };
const stageAr = (s: Stage) => gradeLabel(s);

function readToken() {
  try { return sessionStorage.getItem('wz_admin') ?? ''; } catch { return ''; }
}

function Toggle({ on, label, disabled, onChange }: { on: boolean; label: string; disabled?: boolean; onChange: (on: boolean) => void }) {
  return <button type="button" className="switch" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} />;
}

function Row({ title, body, children }: { title: string; body?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="list-row" style={{ alignItems: 'center' }}>
      <div style={{ flex: 1, minInlineSize: 0 }}>
        <div className="type-section">{title}</div>
        {body && <div className="type-meta">{body}</div>}
      </div>
      {children}
    </div>
  );
}

export function Switches() {
  const [token, setToken] = useState(readToken);
  const [editToken, setEditToken] = useState(!readToken());
  const [page, setPage] = useState<{ state: 'idle' | 'loading' | 'ready' | 'error'; data?: Page; error?: ApiErr }>({ state: 'idle' });
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setPage((p) => ({ ...p, state: p.data ? 'ready' : 'loading' }));
    try {
      setPage({ state: 'ready', data: await api<Page>('/api/admin/switches', { headers: { authorization: `Bearer ${token}` } }) });
    } catch (e) {
      setPage({ state: 'error', error: e as ApiErr });
    }
  }, [token]);
  useEffect(() => void load(), [load]);

  const set = async (key: string, on: boolean) => {
    setBusy(key);
    try {
      await api('/api/admin/switches', { body: { key, on }, headers: { authorization: `Bearer ${token}` } });
      await Promise.all([load(), refreshModules()]);
    } catch (e) {
      setPage((p) => ({ ...p, state: 'error', error: e as ApiErr }));
    } finally {
      setBusy(null);
    }
  };

  const d = page.data;
  return (
    <>
      <AppBar title="تشغيل الأقسام" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {editToken ? (
          <form className="card" style={{ display: 'grid', gap: 'var(--space-2)' }} onSubmit={(e) => { e.preventDefault(); setEditToken(false); void load(); }}>
            <label className="type-label" htmlFor="tok">رمز المراجعة</label>
            <input id="tok" className="input num" dir="ltr" type="password" autoComplete="off" value={token} onChange={(e) => { setToken(e.target.value); try { sessionStorage.setItem('wz_admin', e.target.value); } catch { /* private mode */ } }} />
            <button className="btn btn-primary" disabled={!token}>دخول</button>
          </form>
        ) : (
          <button className="btn btn-ghost" style={{ justifySelf: 'start' }} onClick={() => setEditToken(true)}><Icon name="key" /> تغيير الرمز</button>
        )}

        {page.state === 'loading' && <SkeletonRows rows={6} />}
        {page.state === 'error' && <ErrorState error={page.error!} onRetry={load} />}
        {d && (
          <>
            <p className="type-label" style={{ margin: 0 }}>أي قسم تطفئه يختفي من التطبيق فوراً عند الطلاب، ويرجع كما كان عندما تشغّله.</p>
            <Link to="/dates" className="btn btn-secondary btn-block"><Icon name="clock" size={20} /> مواعيد الامتحانات والنتائج</Link>

            <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <h2 className="type-section" style={{ margin: 0 }}>الأقسام</h2>
              <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
                {d.modules.map((m) => (
                  <Row
                    key={m.id}
                    title={m.nameAr}
                    body={<>{m.descAr}{m.needsEnv && !m.envReady && <><br /><span style={{ color: 'var(--warning)' }}>مقفل: يحتاج تفعيلاً من إعدادات الخادم بعد موافقتك على الكلفة.</span></>}</>}
                  >
                    <Toggle on={m.on} label={m.nameAr} disabled={busy !== null || (m.needsEnv !== null && !m.envReady)} onChange={(on) => set(`module:${m.id}`, on)} />
                  </Row>
                ))}
              </div>
            </section>

            <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <h2 className="type-section" style={{ margin: 0 }}>الصفوف</h2>
              <p className="type-label" style={{ margin: 0 }}>صف مطفأ لا يراه الطالب، ولا مواده. أي صف جديد يبدأ مطفأ حتى يجهز محتواه.</p>
              <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
                {d.stages.map((s) => (
                  <Row key={s.stage} title={stageAr(s.stage)} body={s.ministerial ? 'امتحان وزاري' : undefined}>
                    <Toggle on={s.on} label={stageAr(s.stage)} disabled={busy !== null} onChange={(on) => set(`stage:${s.stage}`, on)} />
                  </Row>
                ))}
              </div>
            </section>

            {d.stages.map((st) => (
              // Grades that are off fold away, so twelve grades stay one short page on a phone.
              <details key={st.stage} open={st.on} style={{ display: 'grid', gap: 'var(--space-2)' }}>
                <summary className="type-section" style={{ cursor: 'pointer', minBlockSize: 44, display: 'flex', alignItems: 'center' }}>مواد {stageAr(st.stage)}{!st.on && <span className="badge badge-neutral" style={{ marginInlineStart: 'var(--space-2)' }}>الصف مطفأ</span>}</summary>
                <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
                  {d.subjects.filter((s) => s.stage === st.stage).map((s) => {
                    const name = [s.nameAr, BRANCH_AR[s.branch]].filter(Boolean).join(' · ');
                    return (
                      <Row key={s.id} title={name} body={<>أسئلة: <Num>{s.questions}</Num></>}>
                        <Toggle on={s.on} label={name} disabled={busy !== null} onChange={(on) => set(`subject:${s.id}`, on)} />
                      </Row>
                    );
                  })}
                </div>
              </details>
            ))}
          </>
        )}
      </div>
    </>
  );
}
