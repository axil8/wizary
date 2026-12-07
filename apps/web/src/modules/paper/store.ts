// What the phone keeps for airplane mode (Z13): one pack per exam subject (the bank, worked solutions, check
// keys, hints), the hint and unlock state of each question, and an outbox of answers made offline that are
// sent when the connection is back. Nothing personal: no name, no PIN, only question ids and answers.
import type { OfflinePack, PackQuestion } from '@wizary/shared';
import { saveLessons } from '../learn/offline';

const CACHE = 'wz-packs-v1';
const INDEX = 'wz.packs';
const HELP = 'wz.help';
const OUTBOX = 'wz.outbox';

export interface PackInfo {
  exam: string;
  nameAr: string;
  hash: string;
  savedAt: number;
  count: number;
}

const read = <T>(key: string, fallback: T): T => {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? 'null') as T | null) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, v: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage full or private mode: the app still works online */
  }
};

const subs = new Set<() => void>();
export function onPacksChange(f: () => void) {
  subs.add(f);
  return () => void subs.delete(f);
}
const changed = () => subs.forEach((f) => f());

// ---------------------------------------------------------------------------------------------------------
// Packs. Stored in the Cache API (no size limit worth worrying about); in memory when it is missing (http dev).

const mem = new Map<string, OfflinePack>();
const keyOf = (exam: string) => `/offline-pack/${exam}`;
const hasCaches = () => typeof caches !== 'undefined';

export const listPacks = (): PackInfo[] => read<PackInfo[]>(INDEX, []);

export async function getPack(exam: string): Promise<OfflinePack | null> {
  const hit = mem.get(exam);
  if (hit) return hit;
  if (!hasCaches() || !listPacks().some((p) => p.exam === exam)) return null;
  try {
    const res = await (await caches.open(CACHE)).match(keyOf(exam));
    if (!res) return null;
    const pack = (await res.json()) as OfflinePack;
    mem.set(exam, pack);
    return pack;
  } catch {
    return null;
  }
}

export async function allPacks(): Promise<OfflinePack[]> {
  const out = await Promise.all(listPacks().map((p) => getPack(p.exam)));
  return out.filter((p): p is OfflinePack => p !== null);
}

async function putPack(pack: OfflinePack) {
  mem.set(pack.exam.id, pack);
  if (hasCaches()) {
    try {
      await (await caches.open(CACHE)).put(keyOf(pack.exam.id), new Response(JSON.stringify(pack), { headers: { 'content-type': 'application/json' } }));
    } catch {
      /* keep the in-memory copy */
    }
  }
  const info: PackInfo = { exam: pack.exam.id, nameAr: pack.exam.nameAr, hash: pack.hash, savedAt: Date.now(), count: pack.questions.length };
  write(INDEX, [...listPacks().filter((p) => p.exam !== pack.exam.id), info]);
  changed();
}

/**
 * Downloads (or refreshes) one subject's pack. Sends the saved hash, so an unchanged bank costs one tiny reply.
 * Returns the pack on the phone after the call, or throws when there is none and the network failed.
 */
export async function savePack(exam: string): Promise<OfflinePack> {
  const have = listPacks().find((p) => p.exam === exam);
  let res: Response;
  try {
    res = await fetch(`/api/offline/pack?exam=${encodeURIComponent(exam)}`, {
      credentials: 'same-origin',
      headers: have ? { 'if-none-match': `"${have.hash}"` } : {},
    });
  } catch (e) {
    const local = await getPack(exam);
    if (local) return local;
    throw e;
  }
  if (res.status === 304) {
    const local = await getPack(exam);
    if (local) {
      write(INDEX, listPacks().map((p) => (p.exam === exam ? { ...p, savedAt: Date.now() } : p)));
      changed();
      void saveLessons(exam);
      return local;
    }
    return savePackFresh(exam);
  }
  // 404: the subject was switched off or has no questions any more, so it leaves the phone too.
  if (res.status === 404) await removePack(exam);
  if (!res.ok) throw new Error(`pack ${res.status}`);
  const pack = (await res.json()) as OfflinePack;
  await putPack(pack);
  void saveLessons(exam);
  return pack;
}

async function savePackFresh(exam: string): Promise<OfflinePack> {
  const res = await fetch(`/api/offline/pack?exam=${encodeURIComponent(exam)}`, { credentials: 'same-origin' });
  if (!res.ok) throw new Error(`pack ${res.status}`);
  const pack = (await res.json()) as OfflinePack;
  await putPack(pack);
  return pack;
}

export async function removePack(exam: string) {
  mem.delete(exam);
  if (hasCaches()) await (await caches.open(CACHE)).delete(keyOf(exam)).catch(() => false);
  write(INDEX, listPacks().filter((p) => p.exam !== exam));
  changed();
}

/** Refreshes every saved pack older than `maxAgeMs`. Quiet: a failure keeps the old pack. */
export async function refreshPacks(maxAgeMs = 12 * 3_600_000) {
  for (const p of listPacks()) {
    if (Date.now() - p.savedAt < maxAgeMs) continue;
    await savePack(p.exam).catch(() => undefined);
  }
}

export async function findQuestion(id: string): Promise<{ pack: OfflinePack; q: PackQuestion } | null> {
  for (const pack of await allPacks()) {
    const q = pack.questions.find((x) => x.id === id);
    if (q) return { pack, q };
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------
// Hint and unlock state per question, so a question opened offline behaves as it did online.

export interface LocalHelp {
  rungs: number;
  unlocked: boolean;
}

export const getHelp = (id: string): LocalHelp => read<Record<string, LocalHelp>>(HELP, {})[id] ?? { rungs: 0, unlocked: false };

export function setHelp(id: string, patch: Partial<LocalHelp>) {
  const all = read<Record<string, LocalHelp>>(HELP, {});
  const cur = all[id] ?? { rungs: 0, unlocked: false };
  // Never go backwards: online and offline state merge to the furthest point.
  all[id] = { rungs: Math.max(cur.rungs, patch.rungs ?? 0), unlocked: cur.unlocked || !!patch.unlocked };
  write(HELP, all);
}

// ---------------------------------------------------------------------------------------------------------
// Outbox: writes made offline, replayed in order when the connection is back.

export interface OutboxItem {
  path: string;
  body: unknown;
  at: number;
}

export const outbox = (): OutboxItem[] => read<OutboxItem[]>(OUTBOX, []);

export function enqueue(path: string, body: unknown) {
  write(OUTBOX, [...outbox(), { path, body, at: Date.now() }].slice(-200));
  changed();
}

let flushing = false;

/** Sends what was saved offline. Stops at the first network failure; drops items the server refuses. */
export async function flushOutbox(): Promise<number> {
  if (flushing) return 0;
  flushing = true;
  let sent = 0;
  try {
    for (;;) {
      const [item] = outbox();
      if (!item) break;
      let res: Response;
      try {
        res = await fetch(item.path, { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(item.body) });
      } catch {
        break;
      }
      if (res.status === 429 || res.status >= 500) break;
      // 2xx: delivered. Other 4xx: the server will never take it (question removed, bad body), so drop it.
      write(OUTBOX, outbox().slice(1));
      sent++;
    }
  } finally {
    flushing = false;
    if (sent) changed();
  }
  return sent;
}

/** "Delete my practice": the unsent answers, the hint state and any paper in progress. The saved banks stay. */
export function clearLocalPractice() {
  try {
    for (const k of Object.keys(localStorage)) if (k === HELP || k === OUTBOX || k.startsWith('wz.paper.')) localStorage.removeItem(k);
  } catch {
    /* nothing stored */
  }
  changed();
}
