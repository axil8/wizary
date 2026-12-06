// Shown on a screen whose module Zaid has switched off (ZF).
import { AppBar, EmptyState } from '../components/ui';
import { Link } from '../lib/router';

export function ModuleOff() {
  return (
    <>
      <AppBar title="غير متاح" back="/" />
      <div className="screen-inner">
        <EmptyState icon="alert" title="هذا القسم غير متاح حالياً" body="نعمل عليه، وسيعود قريباً." action={<Link to="/" className="btn btn-secondary">الصفحة الأولى</Link>} />
      </div>
    </>
  );
}
