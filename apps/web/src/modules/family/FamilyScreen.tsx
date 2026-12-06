// The parent's side: /family/<link>. One calm weekly card read in a minute; effort, never rank. No account.
import { useEffect, useState } from 'react';
import { familyStageAr, type FamilyCard, type FamilyReviewQuestion } from '@wizary/shared';
import { api, useApi, type ApiErr } from '../../lib/api';
import { Link, navigate } from '../../lib/router';
import { useModuleOn } from '../../lib/modules';
import { errorText } from '../../lib/errors';
import { MathText } from '../../components/Math';
import { AppBar, EmptyState, ErrorState, Footer, Num, Questions, SampleBadge } from '../../components/ui';
import { forgetLink, saveLink, savedLinks } from './links';
import './family.css';

const DAY_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const dayName = (iso: string) => DAY_AR[new Date(`${iso}T12:00:00Z`).getUTCDay()]!;

type Tab = 'week' | 'review' | 'plans';

export function FamilyScreen({ token }: { token: string }) {
  const q = useApi<FamilyCard>(`/api/family/card/${encodeURIComponent(token)}`);
  const [tab, setTab] = useState<Tab>('week');
  const passesOn = useModuleOn('passes');
  const [links, setLinks] = useState(savedLinks);

  useEffect(() => {
    if (q.state === 'ready') {
      saveLink(token, familyStageAr(q.data.stage, q.data.branch));
      setLinks(savedLinks());
    }
    if (q.state === 'error' && q.error.status === 404) {
      forgetLink(token);
      setLinks(savedLinks());
    }
  }, [q.state, token]); // eslint-disable-line react-hooks/exhaustive-deps

  const tabs: [Tab, string][] = [['week', 'الأسبوع'], ...(q.state === 'ready' && q.data.reviewTogether ? [['review', 'نراجع معاً'] as [Tab, string]] : []), ...(passesOn ? [['plans', 'الاشتراك'] as [Tab, string]] : [])];

  return (
    <>
      <AppBar title="بطاقة الأهل" />
      <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <p className="type-label" style={{ margin: 0 }}>رابط شاركه الطالب معك · بلا حساب وبلا أسماء</p>
        {links.length > 1 && (
          <div className="chips" aria-label="الأبناء">
            {links.map((l) => (
              <button key={l.token} className="chip" aria-pressed={l.token === token} onClick={() => { setTab('week'); navigate(`/family/${l.token}`, { replace: true }); }}>
                {l.label}
              </button>
            ))}
          </div>
        )}
        {tabs.length > 1 && (
          <div className="chips" role="tablist">
            {tabs.map(([id, label]) => (
              <button key={id} className="chip" role="tab" aria-selected={tab === id} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
            ))}
          </div>
        )}
        {q.state === 'loading' && <CardSkeleton />}
        {q.state === 'error' && (q.error.status === 404
          ? <EmptyState icon="alert" title="هذا الرابط لا يعمل" body="ربما أوقفه الطالب أو عمل رابطاً جديداً. اطلب منه الرابط الجديد من الإعدادات." />
          : <ErrorState error={q.error} onRetry={q.reload} />)}
        {q.state === 'ready' && tab === 'week' && <Week card={q.data} />}
        {q.state === 'ready' && tab === 'review' && <ReviewTogether token={token} />}
        {q.state === 'ready' && tab === 'plans' && <Plans />}
        <Footer />
      </div>
    </>
  );
}

function CardSkeleton() {
  return (
    <div className="card" aria-busy="true" style={{ display: 'grid', gap: 'var(--space-3)' }}>
      <div className="skeleton" style={{ blockSize: 18, inlineSize: '40%' }} />
      <div className="skeleton" style={{ blockSize: 120 }} />
      <div className="skeleton" style={{ blockSize: 64 }} />
    </div>
  );
}

function Week({ card }: { card: FamilyCard }) {
  if (card.stage === null) {
    return <EmptyState icon="book" title="لا يوجد تدريب بعد" body="حين يحلّ الطالب أسئلة ويصحّحها، يظهر جهده هنا: الأيام، عدد الأسئلة، والأخطاء التي صحّحها." />;
  }
  const max = Math.max(1, ...card.days.map((d) => d.questions));
  const untouched = card.untouched[0];
  return (
    <>
      <section className="card" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <h2 className="type-section" style={{ margin: 0 }}>هذا الأسبوع · {familyStageAr(card.stage, card.branch)}</h2>
          <span className="type-meta"><Num>{card.from}</Num> ← <Num>{card.to}</Num></span>
        </div>
        <div className="fam-days" role="img" aria-label={`أسئلة كل يوم: ${card.days.map((d) => `${dayName(d.date)} ${d.questions}`).join('، ')}`}>
          {card.days.map((d) => (
            <div key={d.date}>
              <i className={d.questions ? '' : 'zero'} style={{ blockSize: d.questions ? `${Math.max(8, (d.questions / max) * 84)}px` : undefined }} />
              <span>{dayName(d.date).replace('ال', '')}</span>
            </div>
          ))}
        </div>
        <div className="fam-facts">
          <div><b><Num>{card.daysActive} / 7</Num></b><span className="type-meta">أيام درس فيها</span></div>
          <div><b><Num>{card.questions}</Num></b><span className="type-meta">أسئلة حلّها وصحّحها</span></div>
          <div><b><Num>{card.fixed}</Num></b><span className="type-meta">أخطاء صحّحها بعد المراجعة</span></div>
          <div><b><Num>{card.touched.length}</Num></b><span className="type-meta">مواد فتحها</span></div>
        </div>
      </section>

      <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <h2 className="type-section" style={{ margin: 0 }}>المواد التي درسها</h2>
        {card.touched.length > 0
          ? <div className="chips" style={{ flexWrap: 'wrap' }}>{card.touched.map((s) => <span key={s.examSubjectId} className="badge badge-neutral" style={{ minBlockSize: 28, paddingInline: 'var(--space-3)' }}>{s.nameAr}</span>)}</div>
          : <p className="type-body" style={{ margin: 0 }}>لم يحلّ أسئلة هذا الأسبوع.</p>}
        {untouched && (
          <p className="type-label" style={{ margin: 0 }}>
            {untouched.daysSince === null ? <>لم يفتح {untouched.nameAr} بعد.</> : <>لم يفتح {untouched.nameAr} منذ <Num>{untouched.daysSince}</Num> {untouched.daysSince <= 10 ? 'أيام' : 'يوماً'}.</>}
            {card.untouched.length > 1 && <> ومعها <Num>{card.untouched.length - 1}</Num> مواد أخرى.</>}
          </p>
        )}
      </section>

      {card.night && (
        <section className="card" style={{ display: 'grid', gap: 'var(--space-2)', background: 'var(--accent-tint)', borderColor: 'transparent' }}>
          <h2 className="type-section" style={{ margin: 0 }}>سؤال الليلة</h2>
          <p className="type-body" style={{ margin: 0 }}>
            {card.night.kind === 'fixed'
              ? <>اسأله أن يشرح لك كيف حلّ هذا السؤال من {card.night.subjectAr}، فصل «{card.night.chapterName}». أخطأ فيه من قبل ثم صحّحه هذا الأسبوع.</>
              : <>هذا السؤال من {card.night.subjectAr}، فصل «{card.night.chapterName}»، ما زال في دفتر أخطائه. اسأله أين توقّف فيه.</>}
          </p>
          <div className="card" style={{ background: 'var(--bg-primary)' }}><MathText src={card.night.textMd} className="type-body" /></div>
          <span className="type-meta">لا يهمّ أن تعرف الجواب. المهم أن يشرح لك بكلامه.</span>
        </section>
      )}

      <p className="type-meta" style={{ margin: 0, background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', padding: 'var(--space-3)' }}>
        البطاقة تعرض الجهد فقط: أيام، أسئلة، وأخطاء صُحِّحت. لا ترتيب بين الطلاب، ولا توقّع للدرجة. الطالب يستطيع إيقاف الرابط متى شاء.
      </p>
    </>
  );
}

function ReviewTogether({ token }: { token: string }) {
  const q = useApi<{ questions: FamilyReviewQuestion[] }>(`/api/family/review/${encodeURIComponent(token)}`);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [knew, setKnew] = useState(0);
  const [later, setLater] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  if (q.state === 'loading') return <CardSkeleton />;
  if (q.state === 'error') return <ErrorState error={q.error} onRetry={q.reload} />;
  const qs = q.data.questions;
  if (qs.length === 0) return <EmptyState icon="book" title="لا أسئلة للمراجعة الآن" body="حين تتوفّر أسئلة لصفّه تظهر هنا خمسة كل يوم." />;
  if (i >= qs.length) {
    return (
      <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <h2 className="type-section" style={{ margin: 0 }}>انتهت مراجعة اليوم</h2>
        <div className="fam-facts">
          <div><b><Num>{knew} / {qs.length}</Num></b><span className="type-meta">أجاب عنها</span></div>
          <div><b><Num>{later}</Num></b><span className="type-meta">تعود بعد <Num>3</Num> أيام</span></div>
        </div>
        <p className="type-label" style={{ margin: 0 }}>الأسئلة التي لم يعرفها تدخل دفتر أخطائه وتعود في مراجعة قادمة. لا درجة ولا علامة حمراء.</p>
        <button className="btn btn-secondary btn-block" onClick={() => { setI(0); setKnew(0); setLater(0); setShown(false); q.reload(); }}>من جديد</button>
      </section>
    );
  }
  const cur = qs[i]!;
  async function next(ok: boolean) {
    setErr(null);
    if (ok) setKnew((n) => n + 1);
    else {
      try {
        await api(`/api/family/review/${encodeURIComponent(token)}/later`, { body: { questionId: cur.questionId } });
        setLater((n) => n + 1);
      } catch (e) { setErr(errorText(e as ApiErr)); return; }
    }
    setI((n) => n + 1);
    setShown(false);
  }
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-2)' }}>
        <span className="type-meta">{cur.subjectAr}{cur.isSample && <> · <SampleBadge /></>}</span>
        <span className="type-meta">سؤال <Num>{i + 1} / {qs.length}</Num></span>
      </div>
      <div className="progress" aria-hidden="true"><i style={{ inlineSize: `${(i / qs.length) * 100}%` }} /></div>
      <section className="card" style={{ display: 'grid', gap: 'var(--space-3)', minBlockSize: 150, alignContent: 'center' }}>
        <span className="type-meta">اقرأ السؤال عليه بصوتك</span>
        <MathText src={cur.textMd} className="type-section" />
        {shown && <div className="fam-answer">الجواب: <MathText src={cur.answerMd} /></div>}
      </section>
      {shown ? (
        <div className="fam-two">
          <button className="btn btn-primary" onClick={() => next(true)}>أجاب</button>
          <button className="btn btn-secondary" onClick={() => next(false)}>نراجعها لاحقاً</button>
        </div>
      ) : (
        <button className="btn btn-primary btn-block" onClick={() => setShown(true)}>أظهر الجواب لي</button>
      )}
      {err && <p className="type-label" role="alert" style={{ margin: 0, color: 'var(--error)' }}>{err}</p>}
      <p className="type-meta" style={{ margin: 0 }}>الهاتف بيدك أنت، لا بيد الطفل. عشر دقائق في اليوم تكفي. <Questions n={qs.length} /> كل يوم.</p>
    </>
  );
}

function Plans() {
  return (
    <>
      <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <h2 className="type-section" style={{ margin: 0 }}>المجاني يبقى مجانياً</h2>
        <p className="type-label" style={{ margin: 0 }}>أسئلة السنوات السابقة، الحلول خطوة بخطوة، التلميحات، التصحيح الذاتي، دفتر الأخطاء، وهذه البطاقة.</p>
      </section>
      <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <h2 className="type-section" style={{ margin: 0 }}>اشتراك الطالب</h2>
        <p className="type-label" style={{ margin: 0 }}>دفعة واحدة لمادة أو لكل مواد الصف، تغطّي الموسم. بلا اشتراك شهري.</p>
        <Link to="/passes" className="btn btn-primary btn-block">الأسعار والاشتراك</Link>
      </section>
    </>
  );
}
