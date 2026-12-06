// قبول (Z22, /qabool): the free admission guide for grade 12. Three parts: the average from the seven marks,
// the colleges whose published minimum in past years was at or below it (history with dates and sources,
// never a forecast), and the steps to apply. Marks and the list stay on the device (lib/qabool.ts).
import { useMemo, useState } from 'react';
import {
  ADMISSION_SUBJECTS, GENDER_AR, average, latest, standing,
  type AdmissionBranch, type AdmissionData, type AdmissionProgram, type Standing,
} from '@wizary/shared';
import { useApi } from '../lib/api';
import { useQabool } from '../lib/qabool';
import { AppBar, EmptyState, ErrorState, Footer, Num, SkeletonRows } from '../components/ui';

type View = 'calc' | 'where' | 'steps';
const VIEWS: [View, string][] = [['calc', 'معدّلي'], ['where', 'أين قُبل غيري'], ['steps', 'خطوات التقديم']];
const ALL = 'كل العراق';

const GROUPS: [Standing, string, string][] = [
  ['within', 'معدّلك أعلى من حدّها', 'badge-ok'],
  ['edge', 'على الحافة', 'badge-sample'],
  ['above', 'حدّها أعلى من معدّلك', 'badge-neutral'],
];

const f2 = (n: number) => n.toFixed(2);

export function Qabool() {
  const [prefs, setPrefs] = useQabool();
  const [view, setView] = useState<View>('calc');
  const [gov, setGov] = useState(ALL);
  const [open, setOpen] = useState<AdmissionProgram | null>(null);
  const q = useApi<AdmissionData>('/api/admission');

  const branch = prefs.branch;
  const subjects = ADMISSION_SUBJECTS[branch];
  const marks = prefs.marks[branch];
  const filled = subjects.every((s) => typeof marks[s.key] === 'number');
  const values = subjects.map((s) => marks[s.key] ?? 0);
  const avg = filled ? average(values) : null;
  const total = values.reduce((a, b) => a + b, 0);

  const setMark = (key: string, raw: string) => {
    // A phone keyboard may type Arabic-Indic digits: turn them into 0-9 before reading the number.
    const digits = raw.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/\D/g, '').slice(0, 3);
    const next = { ...marks };
    if (digits === '') delete next[key];
    else next[key] = Math.min(100, Number(digits));
    setPrefs({ marks: { ...prefs.marks, [branch]: next } });
  };
  const toggleSaved = (id: string) =>
    setPrefs({ saved: prefs.saved.includes(id) ? prefs.saved.filter((x) => x !== id) : [...prefs.saved, id] });
  const move = (id: string, by: -1 | 1) => {
    const i = prefs.saved.indexOf(id);
    const j = i + by;
    if (i < 0 || j < 0 || j >= prefs.saved.length) return;
    const s = [...prefs.saved];
    [s[i], s[j]] = [s[j]!, s[i]!];
    setPrefs({ saved: s });
  };

  const data = q.state === 'ready' ? q.data : null;
  const programs = useMemo(() => (data ? data.programs.filter((p) => p.branch === branch) : []), [data, branch]);
  const govs = useMemo(() => [ALL, ...[...new Set(programs.map((p) => p.govAr))].sort((a, b) => (a === 'بغداد' ? -1 : b === 'بغداد' ? 1 : a.localeCompare(b, 'ar')))], [programs]);
  const shown = programs.filter((p) => gov === ALL || p.govAr === gov).sort((a, b) => (latest(b)?.avg ?? 0) - (latest(a)?.avg ?? 0));
  const byId = new Map((data?.programs ?? []).map((p) => [p.id, p]));
  const savedList = prefs.saved.map((id) => byId.get(id)).filter((p): p is AdmissionProgram => !!p);

  return (
    <>
      <AppBar title="قبول" back="/home" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <div className="chips" role="tablist" aria-label="أقسام قبول">
          {VIEWS.map(([v, label]) => (
            <button key={v} role="tab" className="chip" aria-selected={view === v} aria-pressed={view === v} onClick={() => setView(v)}>{label}</button>
          ))}
        </div>

        {view === 'calc' && (
          <>
            <div className="chips" role="group" aria-label="الفرع">
              {(['sci', 'lit'] as AdmissionBranch[]).map((b) => (
                <button key={b} className="chip" aria-pressed={branch === b} onClick={() => setPrefs({ branch: b })}>{b === 'sci' ? 'العلمي' : 'الأدبي'}</button>
              ))}
            </div>
            <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <span className="type-label">معدّلك</span>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
                <span className="tally">{avg === null ? <span className="num">--</span> : <><span className="num">{f2(avg)}</span><small>%</small></>}</span>
                <span className="type-meta">المجموع <Num>{total} / 700</Num></span>
              </div>
              {avg === null
                ? <p className="type-meta" style={{ margin: 0 }}>اكتب درجاتك في المواد السبع ويظهر معدّلك.</p>
                : <button className="btn btn-primary btn-block" onClick={() => setView('where')}>أين قُبل طلاب بهذا المعدّل؟</button>}
            </section>
            <section className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              {subjects.map((s) => (
                <div key={s.key} className="field">
                  <label htmlFor={`qm-${s.key}`} className="type-label">{s.nameAr}</label>
                  <input
                    id={`qm-${s.key}`} className="input num" inputMode="numeric" autoComplete="off" placeholder="0-100"
                    value={marks[s.key] ?? ''} onChange={(e) => setMark(s.key, e.target.value)}
                  />
                </div>
              ))}
            </section>
            <p className="type-meta" style={{ margin: 0 }}>المعدّل هنا مجموع المواد السبع على 7. الحد التنافسي الذي تنشره الوزارة قد يزيد على 100 لأنه يشمل درجات مضافة. لا نحفظ درجاتك على الخادم ولا نطلب اسمك.</p>
          </>
        )}

        {view === 'where' && (
          <>
            {avg === null && (
              <EmptyState icon="flag" title="اكتب درجاتك أولاً" body="نحتاج معدّلك لنقارنه بحدود السنوات الماضية."
                action={<button className="btn btn-primary btn-block" onClick={() => setView('calc')}>احسب معدّلي</button>} />
            )}
            {avg !== null && (
              <>
                <div>
                  <h1 className="type-title" style={{ margin: 0 }}>معدّلك <Num>{f2(avg)}</Num></h1>
                  <p className="type-meta" style={{ margin: 0 }}>نقارنه بآخر حد أدنى منشور لكل كلية في القناة العامة. هذا تاريخ، وليس توقعاً لحدود هذه السنة.</p>
                </div>
                {data && !data.approved && <p className="badge badge-sample" style={{ margin: 0, minBlockSize: 28 }}>أرقام قيد المراجعة: نتحقق منها مقابل ملفات الوزارة</p>}
                {q.state === 'loading' && <SkeletonRows rows={6} />}
                {q.state === 'error' && <ErrorState error={q.error} onRetry={q.reload} />}
                {data && (
                  <>
                    <div className="chips" role="group" aria-label="المحافظة">
                      {govs.map((g) => <button key={g} className="chip" aria-pressed={gov === g} onClick={() => setGov(g)}>{g}</button>)}
                    </div>
                    {shown.length === 0 && <EmptyState icon="map" title="لا كليات لهذا الفرع هنا بعد" body="جرّب «كل العراق»." />}
                    {GROUPS.map(([st, title, badge]) => {
                      const list = shown.filter((p) => standing(avg, latest(p)!.avg) === st);
                      if (!list.length) return null;
                      return (
                        <section key={st} style={{ display: 'grid', gap: 'var(--space-2)' }}>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-2)' }}>
                            <h2 className="type-section" style={{ margin: 0, flex: 1 }}>{title}</h2>
                            <span className="type-meta"><Num>{list.length}</Num> كلية</span>
                          </div>
                          <div className="card divided" style={{ padding: 0 }}>
                            {list.map((p) => <ProgramRow key={p.id} p={p} avg={avg} badge={badge} saved={prefs.saved.includes(p.id)} onOpen={() => setOpen(p)} />)}
                          </div>
                        </section>
                      );
                    })}
                  </>
                )}
              </>
            )}
          </>
        )}

        {view === 'steps' && (
          <>
            <section className="card divided" style={{ padding: 0 }}>
              {STEPS.map(([t, d], i) => (
                <div key={t} className="list-row" style={{ alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                  <span className="badge badge-neutral num">{i + 1}</span>
                  <span style={{ display: 'grid', gap: 2 }}><span className="type-section">{t}</span><span className="type-meta">{d}</span></span>
                </div>
              ))}
            </section>
            <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-2)' }}>
                <h2 className="type-section" style={{ margin: 0, flex: 1 }}>قائمتي بالترتيب</h2>
                <span className="type-meta"><Num>{savedList.length}</Num> كلية</span>
              </div>
              {q.state === 'loading' && prefs.saved.length > 0 && <SkeletonRows rows={2} />}
              {q.state === 'error' && <ErrorState error={q.error} onRetry={q.reload} />}
              {q.state === 'ready' && savedList.length === 0 && (
                <EmptyState icon="list" title="قائمتك فارغة" body="افتح «أين قُبل غيري» وأضف الكليات التي تريدها، ثم رتّبها هنا كما ستكتبها في الاستمارة." />
              )}
              {savedList.length > 0 && (
                <ol className="card divided" style={{ padding: 0, margin: 0, listStyle: 'none' }}>
                  {savedList.map((p, i) => (
                    <li key={p.id} className="list-row" style={{ gap: 'var(--space-2)' }}>
                      <span className="num type-meta" style={{ inlineSize: 20 }}>{i + 1}</span>
                      <button className="btn-ghost" style={{ flex: 1, textAlign: 'start', background: 'none', border: 0, padding: 0, font: 'inherit', color: 'inherit', minBlockSize: 44 }} onClick={() => setOpen(p)}>
                        <span className="type-body" style={{ display: 'block' }}>{p.collegeAr} {GENDER_AR[p.gender]}</span>
                        <span className="type-meta">{p.uniAr}</span>
                      </button>
                      <button className="icon-btn" aria-label="أعلى" disabled={i === 0} onClick={() => move(p.id, -1)}>↑</button>
                      <button className="icon-btn" aria-label="أسفل" disabled={i === savedList.length - 1} onClick={() => move(p.id, 1)}>↓</button>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </>
        )}

        <p className="type-meta" style={{ margin: 0 }}>الحد الأدنى يتغيّر كل سنة حسب عدد المتقدمين والمقاعد، والقبول يتأثر أيضاً بالجنس ومحل السكن وقناة القبول. ما تراه هنا أرقام منشورة لسنوات سابقة مع مصدرها، وليس وعداً بالقبول.</p>
        <Footer />
      </div>

      {open && data && (
        <ProgramSheet p={open} data={data} avg={avg} saved={prefs.saved.includes(open.id)} onToggle={() => toggleSaved(open.id)} onClose={() => setOpen(null)} />
      )}
    </>
  );
}

const STEPS: [string, string][] = [
  ['احسب معدّلك', 'من نتيجتك الوزارية في السادس الإعدادي.'],
  ['اختر كلياتك ورتّبها', 'ضع أولاً ما تريده أكثر، ولا تنسَ كليات حدّها أقل من معدّلك حتى لا تبقى بلا قبول.'],
  ['انتظر فتح استمارة القبول المركزي', 'تعلن وزارة التعليم العالي موعدها بعد ظهور النتائج. جهّز رقمك الامتحاني.'],
  ['قدّم بنفسك على موقع الوزارة', 'التقديم مجاني. اكتب كلياتك بالترتيب الذي في قائمتك.'],
  ['تابع نتيجة القبول', 'تُعلن على موقع الوزارة. وزاري لا يقدّم عنك ولا يعرف نتيجتك.'],
];

function ProgramRow({ p, avg, badge, saved, onOpen }: { p: AdmissionProgram; avg: number; badge: string; saved: boolean; onOpen: () => void }) {
  const last = latest(p)!;
  const d = avg - last.avg;
  return (
    <button className="list-row" onClick={onOpen} style={{ inlineSize: '100%', background: 'none', border: 0, font: 'inherit', color: 'inherit', textAlign: 'start', gap: 'var(--space-3)', cursor: 'pointer' }}>
      <span style={{ flex: 1, minInlineSize: 0, display: 'grid', gap: 2 }}>
        <span className="type-body" style={{ fontWeight: 600 }}>{p.collegeAr} {GENDER_AR[p.gender]}</span>
        <span className="type-meta">{p.uniAr} · {p.govAr}{saved ? ' · في قائمتك' : ''}</span>
      </span>
      <span style={{ display: 'grid', justifyItems: 'end', gap: 2, flex: 'none' }}>
        <span className="num type-section">{f2(last.avg)}</span>
        <span className={`badge ${badge}`}>
          {d >= 0 ? <>أعلى بـ <Num>{f2(d)}</Num></> : <>ينقصك <Num>{f2(-d)}</Num></>}
        </span>
        <span className="type-meta num">{last.year}</span>
      </span>
    </button>
  );
}

function ProgramSheet({ p, data, avg, saved, onToggle, onClose }: { p: AdmissionProgram; data: AdmissionData; avg: number | null; saved: boolean; onToggle: () => void; onClose: () => void }) {
  const src = new Map(data.sources.map((s) => [s.id, s]));
  const used = [...new Set(p.history.map((h) => h.source))].map((id) => src.get(id)!).filter(Boolean);
  return (
    <>
      <div className="sheet-scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="qp-title" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
          <div style={{ flex: 1 }}>
            <h2 id="qp-title" className="type-title" style={{ margin: 0 }}>{p.collegeAr} {GENDER_AR[p.gender]}</h2>
            <p className="type-meta" style={{ margin: 0 }}>{p.uniAr} · {p.govAr} · {p.branch === 'sci' ? 'الفرع العلمي' : 'الفرع الأدبي'}</p>
          </div>
          <button className="icon-btn" aria-label="إغلاق" onClick={onClose}>✕</button>
        </div>
        <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <h3 className="type-section" style={{ margin: 0 }}>الحد الأدنى المنشور</h3>
          <div className="card divided" style={{ padding: 0 }}>
            {p.history.map((h, i) => (
              <div key={i} className="list-row" style={{ gap: 'var(--space-3)' }}>
                <span className="num type-body" style={{ flex: 1 }}>{h.year}</span>
                {h.trackAr && <span className="badge badge-neutral">{h.trackAr}</span>}
                {src.get(h.source)?.kind === 'secondary' && <span className="badge badge-sample">لم يُدقَّق بعد</span>}
                <span className="num type-section">{f2(h.avg)}</span>
              </div>
            ))}
          </div>
          {avg !== null && <p className="tint type-body" style={{ margin: 0 }}>معدّلك <Num>{f2(avg)}</Num>. {standingLine(standing(avg, latest(p)!.avg))}</p>}
          <p className="type-meta" style={{ margin: 0 }}>السنوات الناقصة لم نجد ملفها بعد. لا نقدّر حدّ هذه السنة.</p>
        </section>
        <section style={{ display: 'grid', gap: 'var(--space-1)' }}>
          <h3 className="type-section" style={{ margin: 0 }}>المصدر</h3>
          {used.map((s) => (
            <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="type-meta" style={{ color: 'var(--accent)' }}>
              {s.titleAr}: {s.publisherAr}{s.kind === 'secondary' ? ' (موقع ينقل عن الوزارة)' : ''}
            </a>
          ))}
        </section>
        <button className={`btn btn-block ${saved ? 'btn-secondary' : 'btn-primary'}`} onClick={() => { onToggle(); onClose(); }}>
          {saved ? 'احذف من قائمتي' : 'أضف إلى قائمتي'}
        </button>
      </div>
    </>
  );
}

function standingLine(s: Standing): string {
  if (s === 'within') return 'أعلى من آخر حد منشور لهذه الكلية.';
  if (s === 'edge') return 'قريب جداً من آخر حد منشور: ضع معها كليات حدّها أقل.';
  return 'أقل من آخر حد منشور لهذه الكلية.';
}
