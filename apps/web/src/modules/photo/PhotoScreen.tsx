// Photo reading (Z25), module `photo_marking`, off by default. The student photographs a worked answer; a cheap
// AI model reads each step and compares it with our stored solution (apps/api/src/ai/workers.ts). The notes the
// student sees are ours, built from the stored steps. The photo is deleted right after reading.
import { useEffect, useRef, useState } from 'react';
import type { CheckForm, MarkingResult } from '@wizary/shared';
import { api, ApiErr, useApi } from '../../lib/api';
import { compressPhoto } from '../../lib/image';
import { Link } from '../../lib/router';
import { refreshSession, useSession } from '../../lib/session';
import { errorText } from '../../lib/errors';
import { useModuleOn } from '../../lib/modules';
import { MathText } from '../../components/Math';
import { Icon } from '../../components/Icon';
import { AppBar, EmptyState, ErrorState, Markings, Marks, Num, SampleBadge, SkeletonRows } from '../../components/ui';

type Phase =
  | { kind: 'pick' }
  | { kind: 'working'; preview: string; stage: number }
  | { kind: 'done'; result: MarkingResult }
  | { kind: 'error'; error: ApiErr };

const STAGES = ['نرفع الصورة…', 'نقرأ خطّك…', 'نقارن كل خطوة بالحل المحفوظ…'];

export function PhotoScreen({ id }: { id: string }) {
  const f = useApi<{ form: CheckForm }>(`/api/check/${encodeURIComponent(id)}`);
  return (
    <>
      <AppBar title="صوّر حلّك" back={`/q/${id}/mark`} />
      {f.state === 'loading' && <div className="screen-inner" aria-busy="true"><SkeletonRows rows={3} /></div>}
      {f.state === 'error' && <div className="screen-inner"><ErrorState error={f.error} onRetry={f.reload} /></div>}
      {f.state === 'ready' &&
        (f.data.form.mode !== 'steps' || f.data.form.steps.length === 0 ? (
          <div className="screen-inner">
            <EmptyState icon="image" title="هذا السؤال ما يُصحَّح بالصورة" body="القراءة بالصورة للأسئلة التي لها خطوات حل. استعمل التصحيح الذاتي المجاني." action={<Link to={`/q/${id}/mark`} className="btn btn-primary">صحّح حلّي مجاناً</Link>} />
          </div>
        ) : (
          <Reader key={id} form={f.data.form} />
        ))}
    </>
  );
}

function Reader({ form }: { form: CheckForm }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'pick' });
  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);
  const session = useSession();

  useEffect(() => {
    if (phase.kind !== 'working') return;
    const t = setInterval(() => setPhase((p) => (p.kind === 'working' ? { ...p, stage: Math.min(p.stage + 1, STAGES.length - 1) } : p)), 1500);
    return () => clearInterval(t);
  }, [phase.kind]);

  useEffect(() => () => {
    if (phase.kind === 'working') URL.revokeObjectURL(phase.preview);
  }, [phase]);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setPhase({ kind: 'working', preview: URL.createObjectURL(file), stage: 0 });
    try {
      const blob = await compressPhoto(file).catch(() => {
        throw new ApiErr(0, 'image_too_large');
      });
      const up = await api<{ uploadUrl: string }>('/api/uploads', { body: { contentType: 'image/jpeg', bytes: blob.size } });
      const { imageKey } = await api<{ imageKey: string }>(up.uploadUrl, { method: 'PUT', raw: blob, headers: { 'content-type': 'image/jpeg' } });
      const { result } = await api<{ result: MarkingResult }>('/api/mark', { body: { questionId: form.questionId, imageKey } });
      setPhase({ kind: 'done', result });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setPhase({ kind: 'error', error: e instanceof ApiErr ? e : new ApiErr(0, 'marking_failed') });
    } finally {
      void refreshSession();
    }
  }

  const left = session?.session.markingsLeftToday;
  const isFree = session?.session.kind === 'free';
  return (
    <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
      <details className="card">
        <summary className="type-label" style={{ cursor: 'pointer', display: 'flex', gap: 'var(--space-2)', alignItems: 'center', minBlockSize: 32 }}>
          السؤال · <Marks n={form.marks} /> {form.sourceKind === 'sample' && <SampleBadge />}
        </summary>
        <div style={{ marginBlockStart: 'var(--space-3)' }}><MathText src={form.textMd} className="type-body" /></div>
      </details>

      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
      <input ref={galRef} type="file" accept="image/*" hidden onChange={(e) => void onFile(e.target.files?.[0])} />

      {phase.kind === 'pick' && (
        <>
          <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
            <h2 className="type-section" style={{ margin: 0 }}>حتى نقرأ حلّك صح</h2>
            {[
              ['image', 'صوّر الحل كاملاً من أول خطوة إلى الجواب.'],
              ['bulb', 'ضوء جيد، والورقة مستوية، وسؤال واحد في الصورة.'],
              ['check', 'نقارن كل خطوة بالحل المحفوظ ونقول لك أين ضاعت الدرجة.'],
            ].map(([icon, text]) => (
              <div key={text} style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
                <span style={{ color: 'var(--icon-secondary)' }}><Icon name={icon!} /></span>
                <span className="type-body">{text}</span>
              </div>
            ))}
          </section>
          <p className="type-meta" style={{ margin: 0 }}>تُحذف الصورة بعد القراءة مباشرة. لا تصوّر وجهك أو اسمك.</p>
          {left !== undefined && (
            <p className="type-label" style={{ margin: 0 }} role="status">
              {left > 0 ? (<>باقي لك <Markings n={left} /> اليوم.</>) : 'خلصت قراءات اليوم بالصورة.'}
              {isFree && <> القراءة بالصورة للمشتركين، ومعها محاولة مجانية كل يوم. <Link to="/passes" style={{ color: 'var(--accent)' }}>الاشتراك</Link></>}
            </p>
          )}
          <div className="sticky-cta">
            <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <button className="btn btn-primary btn-block" disabled={left === 0} onClick={() => camRef.current?.click()}><Icon name="camera" /> صوّر الحل</button>
              <button className="btn btn-secondary btn-block" disabled={left === 0} onClick={() => galRef.current?.click()}><Icon name="image" /> اختر من المعرض</button>
              <Link to={`/q/${form.questionId}/mark`} className="btn btn-ghost btn-block">أو صحّح بالكتابة، مجاناً</Link>
            </div>
          </div>
        </>
      )}

      {phase.kind === 'working' && (
        <section className="card" style={{ display: 'grid', gap: 'var(--space-4)', justifyItems: 'center', textAlign: 'center', paddingBlock: 'var(--space-8)' }} aria-busy="true">
          <img src={phase.preview} alt="" style={{ inlineSize: 120, blockSize: 160, objectFit: 'cover', borderRadius: 'var(--radius-md)', opacity: 0.85 }} />
          <div className="progress" style={{ inlineSize: '60%' }}><i style={{ inlineSize: `${((phase.stage + 1) / STAGES.length) * 100}%`, transition: 'inline-size var(--dur-layout) var(--ease)' }} /></div>
          <p className="type-section" style={{ margin: 0 }} role="status">{STAGES[phase.stage]}</p>
        </section>
      )}

      {phase.kind === 'error' && (
        <section className="card" role="alert" style={{ display: 'grid', gap: 'var(--space-3)', textAlign: 'center', paddingBlock: 'var(--space-6)' }}>
          <span style={{ color: 'var(--warning)', justifySelf: 'center' }}><Icon name="alert" size={28} /></span>
          <p className="type-section" style={{ margin: 0 }}>{errorText(phase.error)}</p>
          {phase.error.code === 'free_limit' ? (
            <Link to="/passes" className="btn btn-primary btn-block">الاشتراك</Link>
          ) : (
            <button className="btn btn-primary btn-block" onClick={() => setPhase({ kind: 'pick' })}><Icon name="refresh" /> حاول مرة ثانية</button>
          )}
          <Link to={`/q/${form.questionId}/mark`} className="btn btn-ghost btn-block">صحّح بالكتابة، مجاناً</Link>
        </section>
      )}

      {phase.kind === 'done' && <Result form={form} result={phase.result} again={() => setPhase({ kind: 'pick' })} />}
    </div>
  );
}

function Result({ form, result, again }: { form: CheckForm; result: MarkingResult; again: () => void }) {
  const [reported, setReported] = useState(false);
  const reportOn = useModuleOn('report');
  if (result.unreadable) {
    return (
      <section className="card" style={{ display: 'grid', gap: 'var(--space-3)', textAlign: 'center', paddingBlock: 'var(--space-6)' }}>
        <span style={{ color: 'var(--warning)', justifySelf: 'center' }}><Icon name="image" size={28} /></span>
        <p className="type-section" style={{ margin: 0 }}>ما قدرنا نقرأ الصورة.</p>
        <p className="type-label" style={{ margin: 0 }}>تأكد أن الحل واضح وكامل وفي ضوء جيد. هذه المحاولة ما انحسبت عليك.</p>
        <button className="btn btn-primary btn-block" onClick={again}><Icon name="camera" /> صوّر مرة ثانية</button>
      </section>
    );
  }
  return (
    <>
      <section className="card" style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <span className="type-label">درجتك</span>
        <div className="tally num" aria-label={`${result.score} من ${result.max}`}>
          {result.score}<small>/ {result.max}</small>
        </div>
        <p className="type-body" style={{ margin: 0 }}>{result.summary}</p>
        <p className="type-meta" style={{ margin: 0 }}>
          {result.engine === 'mock' ? 'قراءة تجريبية للعرض (بدون ذكاء اصطناعي). النتيجة لا تعكس حلّك.' : 'قرأ الحلَّ ذكاءٌ اصطناعي وقد يخطئ في قراءة خط اليد. إذا شككت، صحّح بالكتابة.'}
        </p>
      </section>

      <ol className="card divided" style={{ listStyle: 'none', margin: 0, paddingBlock: 0 }} aria-label="القراءة خطوة بخطوة">
        {result.steps.map((s) => (
          <li key={s.order} style={{ display: 'grid', gap: 'var(--space-2)', paddingBlock: 'var(--space-3)' }}>
            <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
              <span style={{ color: s.ok ? 'var(--success)' : 'var(--error)', display: 'grid' }}>
                <Icon name={s.ok ? 'check' : 'x'} label={s.ok ? 'صحيحة' : 'فيها خسارة'} />
              </span>
              <span className="type-section" style={{ flex: 1 }}>الخطوة <Num>{s.order}</Num></span>
              <span className={`badge ${s.ok ? 'badge-ok' : 'badge-bad'}`}>
                حصلت على <Num>{s.awarded}</Num> من <Num>{s.max}</Num>
              </span>
            </div>
            <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}><MathText src={s.reason} /></p>
            {s.fix && (
              <div className="tint">
                <span className="type-meta" style={{ display: 'block', marginBlockEnd: 'var(--space-1)' }}>الخطوة الصحيحة</span>
                <MathText src={s.fix} className="type-body" />
              </div>
            )}
          </li>
        ))}
      </ol>

      <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <Link to={`/q/${form.questionId}`} className="btn btn-primary btn-block">اعرض الحل كاملاً</Link>
        <button className="btn btn-secondary btn-block" onClick={again}><Icon name="camera" /> صوّر مرة ثانية</button>
        <Link to="/bank" className="btn btn-ghost btn-block">سؤال آخر</Link>
        {reportOn && (
          <button
            className="btn btn-ghost"
            style={{ color: 'var(--text-tertiary)', fontWeight: 400 }}
            disabled={reported}
            onClick={async () => {
              const per = result.steps.map((s) => `${s.order}:${s.awarded}/${s.max}`).join(' ');
              await api('/api/report', { body: { questionId: form.questionId, note: `photo ${result.score}/${result.max} ${per}`.slice(0, 500) } }).catch(() => undefined);
              setReported(true);
            }}
          >
            <Icon name="flag" size={16} /> {reported ? 'وصلنا بلاغك. شكراً.' : 'القراءة غلط؟ بلّغنا'}
          </button>
        )}
      </div>
    </>
  );
}
