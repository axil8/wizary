import { Link } from '../lib/router';
import { S } from '../lib/strings';
import { Footer } from '../components/ui';
import { Icon } from '../components/Icon';

export function Welcome() {
  return (
    <div className="screen-inner" style={{ display: 'grid', gap: 'var(--space-6)', paddingBlockStart: 'var(--space-12)' }}>
      <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <h1 className="type-display" style={{ margin: 0 }}>{S.appName}</h1>
        <p className="type-title" style={{ margin: 0 }}>{S.tagline}</p>
        <p className="type-body" style={{ margin: 0, color: 'var(--text-secondary)' }}>{S.welcomeBody}</p>
      </div>
      <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <Link to="/pin" className="btn btn-primary btn-block"><Icon name="key" /> {S.enterPin}</Link>
        <Link to="/bank" className="btn btn-secondary btn-block">{S.tryFree}</Link>
      </div>
      <Footer />
    </div>
  );
}
