import {
  BRANCH_AR, FALLBACK_GRADES, PASS_PRICES_IQD, formatNumber, gradeLabel, sortGrades, hasContent, subjectsFor,
  type CatalogEntry, type CatalogResponse, type GradeInfo, type MarkingResult, type QuestionDetail,
} from '@wizary/shared';
import { Link } from '../lib/router';
import { useApi } from '../lib/api';
import { S } from '../lib/strings';
import { readChoice } from '../lib/study';
import { Icon } from '../components/Icon';
import { MathText } from '../components/Math';
import { ErrorState, Footer, Num, Questions, SampleBadge, SkeletonRows } from '../components/ui';

/** The sample question's worked solution (s-003). Fixed here because the bank keeps a solution locked until an attempt. */
const DEMO_STEPS = [
  { order: 1, textMd: '$3x - 5x < 1 + 7$', marks: 1 },
  { order: 2, textMd: '$-2x < 8$', marks: 1 },
  { order: 3, textMd: 'نقسم على $-2$ ونقلب إشارة التباين: $x > -4$', marks: 1 },
  { order: 4, textMd: 'مجموعة الحل: $\\{x : x > -4\\}$', marks: 1 },
];

/** A fixed example result for the demo card: built from the sample question's steps, labelled as an example. */
function demoResult(q: QuestionDetail): MarkingResult {
  const steps = DEMO_STEPS.map((s, i) => ({
    order: s.order,
    awarded: i >= 2 ? 0 : s.marks,
    max: s.marks,
    ok: i < 2,
    reason: i === 2 ? 'كتبت $x < -4$: نسيت أن تقلب إشارة التباين عند القسمة على عدد سالب.' : i === 3 ? 'لم تُصحّح: التصحيح يتوقف عند أول خطوة خاطئة، مثل سلّم الوزاري.' : 'الخطوة صحيحة.',
    fix: i === 2 ? s.textMd : null,
  }));
  return { questionId: q.id, score: steps.reduce((a, s) => a + s.awarded, 0), max: q.marks, steps, summary: 'توقّف التصحيح عند الخطوة 3: قلب إشارة التباين.', unreadable: false, cached: false, engine: 'example' };
}

const FAQ: [string, string][] = [
  [`هل ${S.appName} تطبيق رسمي؟`, `لا. ${S.appName} أداة تدريب مستقلة، لا علاقة لها بوزارة التربية العراقية.`],
  ['هل تعطوني أسئلة الامتحان القادم؟', 'لا، ولن نفعل. نعرض أسئلة السنوات السابقة بسنتها ودورها فقط. أي جهة تدّعي معرفة أسئلة الامتحان القادم تكذب أو تخالف القانون.'],
  ['من يكتب الحلول؟', 'يحلّ كل سؤالَ نموذجان من الذكاء الاصطناعي كلٌّ وحده، ويفحص برنامج رياضيات الحساب، ثم نراجع المختلَف عليه قبل النشر. الأسئلة المعلّمة «نموذج تجريبي» كتبناها للتجربة وليست من امتحان سابق.'],
  ['هل التصحيح مجاني فعلاً؟', 'نعم. التصحيح الذاتي والتلميحات والحلول مجانية وبلا حد لكل مادة جاهزة. الاشتراك يفتح أشياء إضافية ولا يقفل التصحيح.'],
  ['ماذا تحفظون عني؟', 'لا اسم ولا رقم هاتف ولا حساب. صفّك وموادك محفوظة على جهازك فقط، وتدريبك مربوط برمز عشوائي.'],
];

export function Landing() {
  const demo = useApi<{ question: QuestionDetail }>('/api/questions/s-003');
  const catalog = useApi<CatalogResponse>('/api/catalog');
  const startTo = readChoice() ? '/home' : '/start';
  return (
    <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-8)', paddingBlockStart: 'var(--space-8)' }}>
      <header style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <span className="type-label" style={{ color: 'var(--accent)', fontWeight: 600 }}>{S.appName} · السادس الإعدادي · الثالث المتوسط · السادس الابتدائي</span>
        <h1 className="type-display" style={{ margin: 0, fontSize: 'var(--text-32)' }}>اعرف وين تخسر الدرجات قبل الامتحان الوزاري.</h1>
        <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}>
          حل السؤال على ورقتك، اكتب ناتج كل خطوة، وشوف فوراً أي خطوة أخذت درجتها وأي خطوة ضاعت، حسب سلّم الدرجات. التصحيح الذاتي مجاني وبلا حد، مع تلميحات قبل الحل وحل مفصّل بعده.
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <Link to={startTo} className="btn btn-primary" style={{ flex: 1 }}>ابدأ مجاناً</Link>
          <Link to="/pin" className="btn btn-secondary" style={{ flex: 1 }}>عندي رمز</Link>
        </div>
      </header>

      <section style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <h2 className="type-title" style={{ margin: 0 }}>المواد الجاهزة</h2>
        <p className="type-label" style={{ margin: 0 }}>نعرض المادة هنا حين تُراجع أسئلتها. لا ننشر سؤالاً قبل مراجعته.</p>
        {catalog.state === 'loading' && <SkeletonRows rows={3} />}
        {catalog.state === 'error' && <ErrorState error={catalog.error} onRetry={catalog.reload} />}
        {catalog.state === 'ready' && <StageCards subjects={catalog.data.subjects} grades={catalog.data.grades} />}
        <a href="/papers" className="btn btn-ghost" style={{ justifySelf: 'start', paddingInline: 0 }}>
          حلول الأسئلة الوزارية السابقة <Icon name="chevron" size={16} />
        </a>
      </section>

      <section style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <h2 className="type-title" style={{ margin: 0 }}>شكل التصحيح</h2>
        {demo.state === 'loading' && <div className="skeleton" style={{ blockSize: 220, borderRadius: 'var(--radius-lg)' }} />}
        {demo.state === 'error' && <p className="type-label">ما قدرنا نعرض المثال الآن.</p>}
        {demo.state === 'ready' && <DemoCard q={demo.data.question} />}
      </section>

      <section style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <h2 className="type-title" style={{ margin: 0 }}>كيف يعمل</h2>
        {[
          ['book', 'اختر سؤالاً', 'من أسئلة مرتّبة حسب فصول الكتاب، لكل سؤال درجته وحله خطوة بخطوة.'],
          ['check', 'صحّح بنفسك', 'حل على الورقة، ثم اكتب ناتج كل خطوة بلوحة الرياضيات، أو أشّر على النقاط التي كتبتها، أو اختر الجواب.'],
          ['bulb', 'اعرف وين ضاعت الدرجة', 'كل خطوة: أخذت درجتها أو لا، والخطوة الصحيحة، وليش تضيع الدرجة عندها.'],
        ].map(([icon, title, body], i) => (
          <div key={title} className="card" style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <span className="num" style={{ flex: 'none', inlineSize: 32, blockSize: 32, borderRadius: 'var(--radius-full)', background: 'var(--accent-tint)', color: 'var(--accent)', display: 'grid', placeItems: 'center', fontWeight: 600 }}>{i + 1}</span>
            <div style={{ display: 'grid', gap: 2 }}>
              <span className="type-section" style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}><Icon name={icon!} size={18} /> {title}</span>
              <span className="type-label">{body}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <h2 className="type-title" style={{ margin: 0 }}>مجاني، والاشتراك اختياري</h2>
        <p className="type-body" style={{ margin: 0 }}>مجاني دائماً: التصحيح الذاتي، التلميحات، والحلول المفصّلة.</p>
        <p className="type-body" style={{ margin: 0 }}>
          اشتراك الموسم: السادس الإعدادي مادة واحدة بـ <Num>{formatNumber(PASS_PRICES_IQD[12].subject!)}</Num> دينار أو كل مواد الفرع بـ <Num>{formatNumber(PASS_PRICES_IQD[12].branch!)}</Num>، الثالث المتوسط <Num>{formatNumber(PASS_PRICES_IQD[9].branch!)}</Num>، السادس الابتدائي <Num>{formatNumber(PASS_PRICES_IQD[6].branch!)}</Num>.
        </p>
        <Link to="/passes" className="btn btn-ghost" style={{ justifySelf: 'start', paddingInline: 0 }}>تفاصيل الاشتراك <Icon name="chevron" size={16} /></Link>
      </section>

      <section style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <h2 className="type-title" style={{ margin: 0 }}>أسئلة شائعة</h2>
        <div className="card divided" style={{ paddingBlock: 0 }}>
          {FAQ.map(([q, a]) => (
            <details key={q} style={{ paddingBlock: 'var(--space-3)' }}>
              <summary className="type-section" style={{ cursor: 'pointer' }}>{q}</summary>
              <p className="type-body" style={{ margin: 'var(--space-2) 0 0', color: 'var(--text-secondary)' }}>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
}

/** One card per stage: subjects with approved questions first, then what is being prepared. */
function StageCards({ subjects, grades }: { subjects: CatalogEntry[]; grades?: GradeInfo[] }) {
  // Z23: one card per switched-on grade; the three ministerial years until the catalogue answers.
  const shown = sortGrades((grades ?? FALLBACK_GRADES).filter((g) => g.live));
  return (
    <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
      {shown.map((st) => {
        const all = st.branches.flatMap((b) => subjectsFor(subjects, st.stage, b));
        const ready = all.filter((e) => e.approved > 0);
        const samples = all.filter((e) => e.approved === 0 && e.samples > 0);
        const later = [...new Set(all.filter((e) => !hasContent(e)).map((e) => e.nameAr))];
        return (
          <div key={st.stage} className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <span className="type-section">{gradeLabel(st.stage)}</span>
            {ready.length > 0 ? (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-1_5)' }}>
                {ready.map((e) => (
                  <li key={e.id} style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
                    <Icon name="check" size={16} />
                    <span className="type-body" style={{ flex: 1 }}>{e.nameAr}{st.branches.length > 1 && ` · ${BRANCH_AR[e.branch]}`}</span>
                    {e.published > 0
                      ? <a href={`/papers/${e.id}`} className="type-label" style={{ color: 'var(--accent)' }}><Questions n={e.approved} /></a>
                      : <span className="type-label"><Questions n={e.approved} /></span>}
                  </li>
                ))}
              </ul>
            ) : (
              <span className="type-label">لا توجد مادة مراجَعة بعد.</span>
            )}
            {samples.length > 0 && (
              <span className="type-label"><SampleBadge /> للتجربة الآن: {samples.map((e) => e.nameAr).join('، ')}</span>
            )}
            {later.length > 0 && <span className="type-meta">قيد التحضير: {later.join('، ')}</span>}
          </div>
        );
      })}
    </div>
  );
}

function DemoCard({ q }: { q: QuestionDetail }) {
  const r = demoResult(q);
  return (
    <div className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
      <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
        <span className="badge badge-neutral">مثال</span>
        <SampleBadge />
      </div>
      <MathText src={q.textMd} className="type-body" />
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-3)' }}>
        <div className="tally num">{r.score}<small>/ {r.max}</small></div>
        <span className="type-label">{r.summary}</span>
      </div>
      <ol className="divided" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {r.steps.map((s) => (
          <li key={s.order} style={{ display: 'grid', gap: 'var(--space-1_5)', paddingBlock: 'var(--space-2)' }}>
            <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
              <span style={{ color: s.ok ? 'var(--success)' : 'var(--error)', display: 'grid' }}><Icon name={s.ok ? 'check' : 'x'} size={18} label={s.ok ? 'صحيحة' : 'فيها خسارة'} /></span>
              <span className="type-body" style={{ flex: 1 }}>الخطوة <Num>{s.order}</Num></span>
              <span className={`badge ${s.ok ? 'badge-ok' : 'badge-bad'}`}><Num>{s.awarded}</Num> من <Num>{s.max}</Num></span>
            </div>
            {!s.ok && <span className="type-label"><MathText src={s.reason} /></span>}
            {s.fix && <div className="tint"><MathText src={s.fix} className="type-body" /></div>}
          </li>
        ))}
      </ol>
    </div>
  );
}
