// Lessons and daily cards in airplane mode (look check, 2026-12-07). Every lesson, subject list and card set the
// phone has opened online is kept in the Cache API (`wz-learn-v1`), keyed by its address, and answered from there
// when the network is gone. Saving a subject for offline use (Settings «بدون نت», or the weekly paper) also saves
// that subject's lessons. Nothing here is personal: these are the same lesson texts every student gets.
const CACHE = 'wz-learn-v1';
const LEARN = /^\/api\/(learn(\/(subject|topic)\/[^/?]+)?|cards)(\?.*)?$/;

export const isLearnPath = (path: string) => LEARN.test(path);

const key = (path: string) => new Request(new URL(path, location.origin).toString());

/** Called with every successful online answer; keeps the learn ones. */
export async function keepLearn(path: string, json: unknown) {
  if (!isLearnPath(path) || typeof caches === 'undefined') return;
  try {
    const c = await caches.open(CACHE);
    await c.put(key(path), new Response(JSON.stringify(json), { headers: { 'content-type': 'application/json' } }));
  } catch {
    /* storage full or private mode: online still works */
  }
}

/** The saved answer for `path`, or undefined. */
export async function learnOffline(path: string): Promise<unknown> {
  if (!isLearnPath(path) || typeof caches === 'undefined') return undefined;
  try {
    const hit = await (await caches.open(CACHE)).match(key(path));
    return hit ? await hit.json() : undefined;
  } catch {
    return undefined;
  }
}

/** Saves one subject's lesson list and every lesson in it (a few KB each). Quiet when learn is switched off. */
export async function saveLessons(exam: string) {
  const get = async (path: string) => {
    const res = await fetch(path, { credentials: 'same-origin' });
    if (!res.ok) return null;
    const json = await res.json();
    await keepLearn(path, json);
    return json;
  };
  try {
    const subject = (await get(`/api/learn/subject/${encodeURIComponent(exam)}`)) as { topics?: { topicId: string; minutes: number | null }[] } | null;
    for (const t of subject?.topics ?? []) if (t.minutes !== null) await get(`/api/learn/topic/${encodeURIComponent(t.topicId)}`);
  } catch {
    /* offline or switched off: the lessons opened before are still kept */
  }
}
