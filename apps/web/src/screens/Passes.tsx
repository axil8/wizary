// Student passes: one subject or the whole year's set, paid through wayl.
// Until payments open (GET /api/passes → open=false) the buy button says so and does nothing.
import { useMemo, useState } from 'react';
import { readChoice } from '../lib/study';
import { formatNumber, isExamStage, isoDate, stageAr, type Branch, type ExamStage, type ExamSubject, type Stage } from '@wizary/shared';
import { api, ApiErr, useApi } from '../lib/api';
import { Link, navigate } from '../lib/router';
import { errorText } from '../lib/errors';
import { refreshSession } from '../lib/session';
import { Icon } from '../components/Icon';
import { AppBar, EmptyState, ErrorState, Footer, Num, SkeletonRows } from '../components/ui';

type Kind = 'subject' | 'branch';
interface PassesInfo { open: boolean; prices: Record<ExamStage, Record<Kind, number | null>> }
type Exam = ExamSubject & { questionCount: number };

const SAVED = 'wz_passes';
/** Pass links bought on this device, so the student can get back to them. Only random tokens, no data. */
function savedPasses(): string[] {
  try { return JSON.parse(localStorage.getItem(SAVED) ?? '[]') as string[]; } catch { return []; }
}
function savePass(link: string) {
  try { localStorage.setItem(SAVED, JSON.stringify([link, ...savedPasses().filter((l) => l !== link)].slice(0, 10))); } catch { /* private mode */ }
}

function Price({ iqd }: { iqd: number }) {
  return <span className="type-section num">{formatNumber(iqd)} <span className="type-meta">د.ع</span></span>;
}

export function Passes() {
  const info = useApi<PassesInfo>('/api/passes');
  const exams = useApi<{ exams: Exam[] }>('/api/exams');
  const years = useMemo(() => {
    // Only the ministerial years are sold (Z23): other grades are free practice and have no price.
    const live = exams.data?.exams.filter((e) => e.live && isExamStage(e.stage)) ?? [];
    const keys = [...new Set(live.map((e) => `${e.stage}:${e.branch}`))];
    return keys.map((k) => {
      const [stage, branch] = k.split(':') as [string, Branch];
      return { stage: Number(stage) as ExamStage, branch, subjects: live.filter((e) => `${e.stage}:${e.branch}` === k) };
    });
  }, [exams.data]);
  const [yearKey, setYearKey] = useState<string | null>(null);
  // Opens on the student's own grade and branch (welcome flow choice), not on the first grade in the list.
  const mine = readChoice();
  const year = years.find((y) => `${y.stage}:${y.branch}` === yearKey) ?? years.find((y) => mine && y.stage === mine.stage && y.branch === mine.branch) ?? years.find((y) => mine && y.stage === mine.stage) ?? years[0];
  const [kindPick, setKind] = useState<Kind>('branch');
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const subject = year?.subjects.find((s) => s.id === subjectId) ?? year?.subjects[0];
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiErr | null>(null);
  const saved = savedPasses();
  const prices = year ? info.data?.prices[year.stage] : undefined;
  const kind: Kind = prices?.subject == null ? 'branch' : kindPick;
  const open = info.data?.open === true;

  async function buy() {
    if (!year || !open) return;
    setBusy(true);
    setErr(null);
    try {
      const body = kind === 'subject' ? { kind, examSubjectId: subject!.id } : { kind, stage: year.stage, branch: year.branch };
      const out = await api<{ passLink: string; payUrl: string }>('/api/passes', { body });
      savePass(out.passLink);
      location.assign(out.payUrl);
    } catch (e) {
      setErr(e as ApiErr);
      setBusy(false);
    }
  }

  return (
    <>
      <AppBar title="الاشتراك" back="/settings" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-5)' }}>
        <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h1 className="type-title" style={{ margin: 0 }}>اشترك بنفسك</h1>
          <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}>
            التصحيح الذاتي مجاني للكل. الاشتراك يفتح لك مادة واحدة أو كل مواد صفّك حتى نهاية امتحانات الدور الثالث (تشرين الثاني)، على جهازين.
          </p>
        </section>

        {(info.state === 'loading' || exams.state === 'loading') && <SkeletonRows rows={4} />}
        {info.state === 'error' && <ErrorState error={info.error} onRetry={info.reload} />}
        {exams.state === 'error' && <ErrorState error={exams.error} onRetry={exams.reload} />}
        {info.state === 'ready' && exams.state === 'ready' && years.length === 0 && (
          <EmptyState icon="book" title="لا توجد مواد مفتوحة بعد" body="نضيف المواد تباعاً. ارجع قريباً." />
        )}
        {info.state === 'ready' && exams.state === 'ready' && year && prices && (
          <>
            {years.length > 1 && (
              <div className="field">
                <label htmlFor="year" className="type-label">صفّك</label>
                <select id="year" className="input" value={`${year.stage}:${year.branch}`} onChange={(e) => { setYearKey(e.target.value); setSubjectId(null); }}>
                  {years.map((y) => <option key={`${y.stage}:${y.branch}`} value={`${y.stage}:${y.branch}`}>{stageAr(y.stage, y.branch)}</option>)}
                </select>
              </div>
            )}
            <div className="card divided" style={{ paddingBlock: 0 }} role="radiogroup" aria-label="نوع الاشتراك">
              <label style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', paddingBlock: 'var(--space-3)', cursor: 'pointer', minBlockSize: 44 }}>
                <span style={{ flex: 1, display: 'grid' }}>
                  <span className="type-section">كل مواد {stageAr(year.stage, year.branch)}</span>
                  <span className="type-meta">{year.subjects.map((x) => x.nameAr).join('، ')}، وأي مادة نفتحها لاحقاً هذا الموسم</span>
                </span>
                <Price iqd={prices.branch ?? 0} />
                <input type="radio" name="kind" checked={kind === 'branch'} onChange={() => setKind('branch')} style={{ inlineSize: 20, blockSize: 20, accentColor: 'var(--accent)' }} />
              </label>
              {prices.subject != null && (
              <label style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', paddingBlock: 'var(--space-3)', cursor: 'pointer', minBlockSize: 44 }}>
                <span style={{ flex: 1, display: 'grid' }}>
                  <span className="type-section">مادة واحدة</span>
                  <span className="type-meta">{year.subjects.length === 1 ? year.subjects[0]!.nameAr : 'تختارها تحت'}</span>
                </span>
                <Price iqd={prices.subject} />
                <input type="radio" name="kind" checked={kind === 'subject'} onChange={() => setKind('subject')} style={{ inlineSize: 20, blockSize: 20, accentColor: 'var(--accent)' }} />
              </label>
              )}
            </div>
            {kind === 'subject' && year.subjects.length > 1 && (
              <div className="field">
                <label htmlFor="subject" className="type-label">المادة</label>
                <select id="subject" className="input" value={subject?.id} onChange={(e) => setSubjectId(e.target.value)}>
                  {year.subjects.map((s) => <option key={s.id} value={s.id}>{s.nameAr}</option>)}
                </select>
              </div>
            )}
            {err && <p className="field-error" role="alert" style={{ margin: 0 }}>{errorText(err)}</p>}
            {open ? (
              <button className="btn btn-primary btn-block" disabled={busy} onClick={buy}>
                {busy ? 'جارٍ التجهيز…' : <>ادفع <Num>{formatNumber(prices[kind] ?? 0)}</Num> د.ع عبر wayl</>}
              </button>
            ) : (
              <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
                <button className="btn btn-primary btn-block" disabled aria-describedby="not-open">الدفع غير مفتوح بعد</button>
                <p id="not-open" className="type-meta" style={{ margin: 0 }}>نفتح الدفع الإلكتروني قريباً. إلى ذلك الوقت التصحيح الذاتي مجاني، أو اطلب رمزاً من مدرّسك.</p>
              </div>
            )}
          </>
        )}

        {saved.length > 0 && (
          <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <h2 className="type-label" style={{ margin: 0 }}>اشتراكاتك على هذا الجهاز</h2>
            <div className="card divided" style={{ paddingBlock: 0 }}>
              {saved.map((l, i) => (
                <Link key={l} to={l} className="type-body" style={{ display: 'flex', alignItems: 'center', minBlockSize: 44, gap: 'var(--space-2)' }}>
                  <span style={{ flex: 1 }}>اشتراك <Num>{saved.length - i}</Num></span>
                  <Icon name="chevron" size={16} />
                </Link>
              ))}
            </div>
          </section>
        )}
        <Link to="/pin" className="btn btn-ghost" style={{ justifySelf: 'start' }}>عندي رمز من مدرّسي</Link>
        <Footer />
      </div>
    </>
  );
}

interface PassView {
  pass: {
    kind: Kind; stage: Stage; branch: Branch; examSubjectId: string | null; subjectAr: string | null;
    priceIqd: number; status: 'pending' | 'paid' | 'cancelled'; createdAt: number; paidAt: number | null; expiresAt: number | null;
  };
  code: string | null;
  addedToExistingPin: boolean;
}

export function PassPage({ token }: { token: string }) {
  const q = useApi<PassView>(`/api/pass/${encodeURIComponent(token)}`);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiErr | null>(null);

  async function useHere(code: string) {
    setBusy(true);
    setErr(null);
    try {
      await api('/api/pin/redeem', { body: { pin: code } });
      await refreshSession();
      navigate('/home');
    } catch (e) {
      setErr(e as ApiErr);
      setBusy(false);
    }
  }

  return (
    <>
      <AppBar title="اشتراكك" back="/passes" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        {q.state === 'loading' && <SkeletonRows rows={3} />}
        {q.state === 'error' && (q.error.status === 404 ? <EmptyState icon="key" title="الرابط غير صحيح" body="تأكد أنك نسخت الرابط كاملاً." /> : <ErrorState error={q.error} onRetry={q.reload} />)}
        {q.state === 'ready' && (() => {
          const p = q.data.pass;
          const what = p.kind === 'branch' ? `كل مواد ${stageAr(p.stage, p.branch)}` : `${p.subjectAr ?? ''} · ${stageAr(p.stage, p.branch)}`;
          return (
            <>
              <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
                <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
                  <h1 className="type-section" style={{ margin: 0, flex: 1 }}>{what}</h1>
                  <span className={`badge ${p.status === 'paid' ? 'badge-ok' : 'badge-sample'}`}>{p.status === 'paid' ? 'مدفوع' : 'بانتظار الدفع'}</span>
                </div>
                <span className="type-label"><Num>{formatNumber(p.priceIqd)}</Num> د.ع{p.expiresAt ? <> · صالح حتى <Num>{isoDate(p.expiresAt)}</Num></> : null}</span>
              </section>
              {p.status !== 'paid' && (
                <EmptyState icon="clock" title="يتفعّل الاشتراك بعد الدفع" body="إذا دفعت للتو، انتظر دقيقة وحدّث الصفحة." action={<button className="btn btn-secondary" onClick={q.reload}><Icon name="refresh" /> تحديث</button>} />
              )}
              {p.status === 'paid' && q.data.addedToExistingPin && (
                <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
                  <p className="type-body" style={{ margin: 0 }}>أضفنا الاشتراك إلى رمزك الحالي. ما تحتاج رمزاً جديداً.</p>
                  <Link to="/home" className="btn btn-primary btn-block">ابدأ التدريب</Link>
                </section>
              )}
              {p.status === 'paid' && q.data.code && (
                <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
                  <h2 className="type-section" style={{ margin: 0 }}>رمزك</h2>
                  <code className="num tint" style={{ fontSize: 'var(--text-20)', fontWeight: 600, letterSpacing: '0.08em', textAlign: 'center', paddingBlock: 'var(--space-3)' }}>{q.data.code}</code>
                  <p className="type-meta" style={{ margin: 0 }}>احفظه. يعمل على جهازين، وتحتاجه إذا غيّرت جهازك.</p>
                  {err && <p className="field-error" role="alert" style={{ margin: 0 }}>{errorText(err)}</p>}
                  <button className="btn btn-primary btn-block" disabled={busy} onClick={() => useHere(q.data.code!)}>{busy ? 'جارٍ التفعيل…' : 'فعّله على هذا الجهاز'}</button>
                </section>
              )}
              <p className="type-meta" style={{ margin: 0 }}>هذا الرابط خاص بك. من يملكه يشوف رمزك، فلا تنشره.</p>
            </>
          );
        })()}
        <Footer />
      </div>
    </>
  );
}
