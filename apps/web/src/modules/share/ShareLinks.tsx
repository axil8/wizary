// Entry points for Z26: "share your week" and "invite a friend". Each link disappears with its module (Link
// renders nothing for a switched-off screen), and the row disappears when both are off.
import { useModules } from '../../lib/modules';
import { Link } from '../../lib/router';
import { Icon } from '../../components/Icon';

export function ShareLinks() {
  const { modules } = useModules();
  if (!modules.share_cards && !modules.referral) return null;
  const row = { display: 'flex', alignItems: 'center', gap: 'var(--space-3)', textDecoration: 'none', color: 'inherit' } as const;
  return (
    <div className="card divided" style={{ padding: 0, overflow: 'hidden' }}>
      <Link to="/share" className="list-row" style={row}>
        <Icon name="image" />
        <span style={{ flex: 1, display: 'grid' }}><span className="type-value">شارك أسبوعك</span><span className="type-meta">صورة بلا اسم لما أنجزته هذا الأسبوع</span></span>
        <Icon name="chevron" size={18} />
      </Link>
      <Link to="/invite" className="list-row" style={row}>
        <Icon name="chat" />
        <span style={{ flex: 1, display: 'grid' }}><span className="type-value">ادعُ صديقاً</span><span className="type-meta">رمزك يعطي صديقك تصحيحات مجانية</span></span>
        <Icon name="chevron" size={18} />
      </Link>
    </div>
  );
}
