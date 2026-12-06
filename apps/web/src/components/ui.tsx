import type { ReactNode } from 'react';
import { S } from '../lib/strings';
import { Icon } from './Icon';
import { goBack, Link } from '../lib/router';
import type { ApiErr } from '../lib/api';
import { errorText } from '../lib/errors';
import { useModuleOn } from '../lib/modules';

export function Num({ children }: { children: ReactNode }) {
  return <span className="num">{children}</span>;
}

/** Arabic counted nouns: 1 and 2 use the singular/dual alone; 3–10 plural; 11+ singular accusative. */
export function Count({ n, one, two, few, many }: { n: number; one: string; two: string; few: string; many: string }) {
  if (n === 1) return <span>{one}</span>;
  if (n === 2) return <span>{two}</span>;
  return (
    <span>
      <Num>{n}</Num> {n <= 10 ? few : many}
    </span>
  );
}

export function Marks({ n }: { n: number }) {
  if (n === 0) return <span><Num>0</Num> درجة</span>;
  return <Count n={n} one="درجة واحدة" two="درجتان" few="درجات" many="درجة" />;
}

export function Markings({ n }: { n: number }) {
  return <Count n={n} one="تصحيح واحد" two="تصحيحان" few="تصحيحات" many="تصحيحاً" />;
}

export function Papers({ n }: { n: number }) {
  return <Count n={n} one="ورقة واحدة" two="ورقتين" few="أوراق" many="ورقة" />;
}

export function Years({ n }: { n: number }) {
  return <Count n={n} one="سنة واحدة" two="سنتين" few="سنوات" many="سنة" />;
}

export function Questions({ n }: { n: number }) {
  return <Count n={n} one="سؤال واحد" two="سؤالان" few="أسئلة" many="سؤالاً" />;
}

export function SampleBadge() {
  return <span className="badge badge-sample">{S.sample}</span>;
}

export function AppBar({ title, back, end }: { title: string; back?: string; end?: ReactNode }) {
  return (
    <header className="appbar">
      {back ? (
        <button className="icon-btn" onClick={() => goBack(back)} aria-label={S.back}>
          <Icon name="back" />
        </button>
      ) : (
        <span style={{ inlineSize: 'var(--space-2)' }} />
      )}
      <h1>{title}</h1>
      {end}
    </header>
  );
}

export function TabBar({ path }: { path: string }) {
  // Z29: with `learn` on, «تعلّم» is the first tab: the student learns before the bank.
  const learnOn = useModuleOn('learn');
  const tabs = [
    ...(learnOn ? [{ to: '/learn', icon: 'bulb', label: 'تعلّم' }] : []),
    { to: '/home', icon: 'home', label: S.tabs.home },
    { to: '/bank', icon: 'book', label: S.tabs.bank },
    { to: '/map', icon: 'map', label: S.tabs.map },
    { to: '/mistakes', icon: 'list', label: S.tabs.mistakes },
  ];
  return (
    <nav className="tabbar" aria-label={S.mainNav}>
      {tabs.map((t) => (
        <Link key={t.to} to={t.to} aria-current={path.startsWith(t.to) ? 'page' : undefined}>
          <Icon name={t.icon} size={22} />
          <span>{t.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="card divided" style={{ padding: 0 }} aria-busy="true" aria-label={S.loading}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="list-row" style={{ flexDirection: 'column', gap: 'var(--space-2)' }}>
          <div className="skeleton" style={{ blockSize: 16, inlineSize: `${70 + ((i * 13) % 25)}%` }} />
          <div className="skeleton" style={{ blockSize: 12, inlineSize: '30%' }} />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon = 'book', title, body, action }: { icon?: string; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="card" style={{ textAlign: 'center', paddingBlock: 'var(--space-8)' }}>
      <div style={{ color: 'var(--icon-secondary)', display: 'grid', placeItems: 'center', marginBlockEnd: 'var(--space-3)' }}>
        <Icon name={icon} size={28} />
      </div>
      <p className="type-section" style={{ margin: 0 }}>{title}</p>
      {body && <p className="type-label" style={{ marginBlock: 'var(--space-2) 0' }}>{body}</p>}
      {action && <div style={{ marginBlockStart: 'var(--space-4)' }}>{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: ApiErr; onRetry: () => void }) {
  return (
    <div className="card" role="alert" style={{ textAlign: 'center', paddingBlock: 'var(--space-6)' }}>
      <div style={{ color: 'var(--error)', display: 'grid', placeItems: 'center', marginBlockEnd: 'var(--space-3)' }}>
        <Icon name="alert" size={28} />
      </div>
      <p className="type-section" style={{ margin: 0 }}>{errorText(error)}</p>
      <button className="btn btn-secondary" style={{ marginBlockStart: 'var(--space-4)' }} onClick={onRetry}>
        <Icon name="refresh" size={18} /> {S.retry}
      </button>
    </div>
  );
}

export function Footer() {
  return <p className="footer-note">{S.disclaimer}</p>;
}
