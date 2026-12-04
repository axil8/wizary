import { useEffect, useRef, useState } from 'react';
import type { MarkingResult, QuestionDetail } from '@wizary/shared';
import { api, ApiErr, useApi } from '../lib/api';
import { compressPhoto } from '../lib/image';
import { Link } from '../lib/router';
import { refreshSession, useSession } from '../lib/session';
import { errorText } from '../lib/errors';
import { MathText } from '../components/Math';
import { Icon } from '../components/Icon';
import { AppBar, ErrorState, Markings, Marks, Num, SampleBadge } from '../components/ui';
import { QuestionSkeleton } from './Question';
import { TutorSheet } from './Tutor';

type Phase = { kind: 'pick' } | { kind: 'working'; preview: string; stage: number } | { kind: 'done'; result: MarkingResult; preview: string } | { kind: 'error'; error: ApiErr; preview?: string };

const STAGES = ['نرفع الصورة…', 'نقرأ خطّك…', 'نقارن حلّك مع سلّم الدرجات…', 'نكتب الملاحظات…'];

export function MarkScreen({ id }: { id: string }) {
  const q = useApi<{ question: QuestionDetail }>(`/api/questions/${encodeURIComponent(id)}`);
  return (
    <>
      <AppBar title="صحّح حلّي" back={`/q/${id}`} />
      {q.state === 'loading' && <QuestionSkeleton />}
      {q.state === 'error' && <div className="screen-inner"><ErrorState error={q.error} onRetry={q.reload} /></div>}
      {q.state === 'ready' && <Marker q={q.data.question} />}
    </>
  );
}

function Marker({ q }: { q: QuestionDetail }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'pick' });
  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);
  const session = useSession();

  useEffect(() => {
    if (phase.kind !== 'working') return;
    const t = setInterval(() => setPhase((p) => (p.kind === 'working' ? { ...p, stage: Math.min(p.stage + 1, STAGES.length - 1) } : p)), 2200);
    return () => clearInterval(t);
  }, [phase.kind]);

  async function onFile(file: File | undefined) {
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setPhase({ kind: 'working', preview, stage: 0 });
    try {
      const blob = await compressPhoto(file).catch(() => {
        throw new ApiErr(0, 'image_too_large');
      });
      const up = await api<{ uploadUrl: string }>('/api/uploads', { body: { contentType: 'image/jpeg', bytes: blob.size } });
      const { imageKey } = await api<{ imageKey: string }>(up.uploadUrl, { method: 'PUT', raw: blob, headers: { 'content-type': 'image/jpeg' } });
      const { result } = await api<{ result: MarkingResult }>('/api/mark', { body: { questionId: q.id, imageKey } });
      setPhase({ kind: 'done', result, preview });
    } catch (e) {
      setPhase({ kind: 'error', error: e instanceof ApiErr ? e : new ApiErr(0, 'marking_failed'), preview });
    } finally {
      void refreshSession();
    }
  }

  const left = session?.session.markingsLeftToday;
  return (
    <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
      <details className="card">
        <summary className="type-label" style={{ cursor: 'pointer', display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
          السؤال · <Marks n={q.marks} /> {q.sourceKind === 'sample' && <SampleBadge />}
        </summary>
        <div style={{ marginBlockStart: 'var(--space-3)' }}><MathText src={q.textMd} className="type-body" /></div>
      </details>

      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      <input ref={galRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />

      {phase.kind === 'pick' && (
        <>
          <section className="card" style={{ display: 'grid', gap: 'var(--space-3)' }}>
            <h2 className="type-section" style={{ margin: 0 }}>حتى يكون التصحيح دقيقاً</h2>
            {[
              ['image', 'صوّر الحل كاملاً من أول خطوة إلى الجواب.'],
              ['bulb', 'صوّر في ضوء جيد، والورقة مستوية.'],
              ['check', 'سؤال واحد في كل صورة.'],
            ].map(([icon, text]) => (
              <div key={text} style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
                <span style={{ color: 'var(--icon-secondary)' }}><Icon name={icon!} /></span>
                <span className="type-body">{text}</span>
              </div>
            ))}
          </section>
          <p className="type-meta" style={{ margin: 0 }}>
            تُحذف الصورة بعد التصحيح مباشرة. لا تصوّر وجهك أو اسمك.
          </p>
          {left !== undefined && (
            <p className="type-label" style={{ margin: 0 }} role="status">
              {left > 0 ? (<>باقي لك <Markings n={left} /> اليوم.</>) : 'خلصت تصحيحات اليوم.'}
              {session?.session.kind === 'free' && <> <Link to="/pin" style={{ color: 'var(--accent)' }}>أدخل رمز الاشتراك</Link></>}
            </p>
          )}
          <div className="sticky-cta">
            <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
              <button className="btn btn-primary btn-block" disabled={left === 0} onClick={() => camRef.current?.click()}><Icon name="camera" /> صوّر الحل</button>
              <button className="btn btn-secondary btn-block" disabled={left === 0} onClick={() => galRef.current?.click()}><Icon name="image" /> اختر من المعرض</button>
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
          <span style={{ color: 'var(--error)', justifySelf: 'center' }}><Icon name="alert" size={28} /></span>
          <p className="type-section" style={{ margin: 0 }}>{errorText(phase.error)}</p>
          {['free_limit', 'pin_required'].includes(phase.error.code) ? (
            <Link to="/pin" className="btn btn-primary btn-block">أدخل رمز الاشتراك</Link>
          ) : (
            <button className="btn btn-primary btn-block" onClick={() => setPhase({ kind: 'pick' })}><Icon name="refresh" /> حاول مرة ثانية</button>
          )}
        </section>
      )}

      {phase.kind === 'done' && <Result q={q} result={phase.result} again={() => setPhase({ kind: 'pick' })} />}
    </div>
  );
}

export function Result({ q, result, again }: { q: QuestionDetail; result: MarkingResult; again: () => void }) {
  const [tutor, setTutor] = useState(false);
  const [reported, setReported] = useState(false);
  const session = useSession();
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
        <p className="type-body" style={{ margin: 0 }}><MathText src={result.summary} /></p>
        {result.engine === 'mock' && (
          <p className="type-meta" style={{ margin: 0 }}>تصحيح تجريبي للعرض (بدون ذكاء اصطناعي). النتيجة لا تعكس حلّك.</p>
        )}
      </section>

      <ol className="card divided" style={{ listStyle: 'none', margin: 0, paddingBlock: 0 }} aria-label="التصحيح خطوة بخطوة">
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
        {session?.session.kind === 'pin' && (
          <button className="btn btn-secondary btn-block" onClick={() => setTutor(true)}><Icon name="chat" /> ليش؟ اسأل عن الحل</button>
        )}
        <button className="btn btn-secondary btn-block" onClick={again}><Icon name="camera" /> صوّر مرة ثانية</button>
        <Link to="/bank" className="btn btn-ghost btn-block">سؤال آخر</Link>
        <button
          className="btn btn-ghost"
          style={{ color: 'var(--text-tertiary)', fontWeight: 400 }}
          disabled={reported}
          onClick={async () => {
            await api('/api/report', { body: { questionId: q.id, note: `marking ${result.score}/${result.max}` } }).catch(() => undefined);
            setReported(true);
          }}
        >
          <Icon name="flag" size={16} /> {reported ? 'وصلنا بلاغك. شكراً.' : 'التصحيح غلط؟ بلّغ عن خطأ'}
        </button>
      </div>
      {tutor && <TutorSheet q={q} onClose={() => setTutor(false)} />}
    </>
  );
}
