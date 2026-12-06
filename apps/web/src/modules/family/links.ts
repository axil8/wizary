// The family links saved on the parent's phone, so a parent with two children switches between them.
// Kept only on this device (localStorage): the server never learns that two links belong to one family.
const KEY = 'wz_family_links';

export interface SavedLink { token: string; label: string }

export function savedLinks(): SavedLink[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((x): x is SavedLink => !!x && typeof x.token === 'string' && typeof x.label === 'string').slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function saveLink(token: string, label: string) {
  const rest = savedLinks().filter((l) => l.token !== token);
  try { localStorage.setItem(KEY, JSON.stringify([...rest, { token, label }].slice(-6))); } catch { /* private mode: fine */ }
}

export function forgetLink(token: string) {
  try { localStorage.setItem(KEY, JSON.stringify(savedLinks().filter((l) => l.token !== token))); } catch { /* ignore */ }
}
