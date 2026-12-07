import { useCallback, useEffect, useState } from 'react';
import type { ApiError } from '@wizary/shared';
import { OfflineHttpError, offlineAnswer, remember } from '../modules/paper/answer';
import { keepLearn, learnOffline } from '../modules/learn/offline';

export class ApiErr extends Error {
  constructor(public status: number, public code: string, public retryAfterSec?: number, public detail?: string) {
    super(code);
  }
}

export async function api<T>(path: string, init: { method?: string; body?: unknown; raw?: BodyInit; headers?: Record<string, string> } = {}): Promise<T> {
  const headers: Record<string, string> = { ...init.headers };
  let body: BodyInit | undefined = init.raw;
  if (init.body !== undefined) {
    headers['content-type'] = 'application/json';
    body = JSON.stringify(init.body);
  }
  let res: Response;
  try {
    res = await fetch(path, { method: init.method ?? (body ? 'POST' : 'GET'), headers, body, credentials: 'same-origin' });
  } catch {
    // No network: answer from the subjects saved on this phone when we can (airplane mode, Z13).
    let local: unknown;
    try {
      local = await offlineAnswer(path, init);
    } catch (e) {
      if (e instanceof OfflineHttpError) throw new ApiErr(e.status, e.code, undefined, e.detail);
    }
    if (local !== undefined) return local as T;
    // Lessons and cards opened before (or saved with the subject) also open in airplane mode.
    const learnt = (init.method ?? 'GET') === 'GET' && !body ? await learnOffline(path) : undefined;
    if (learnt !== undefined) return learnt as T;
    throw new ApiErr(0, 'network');
  }
  const json = (await res.json().catch(() => null)) as (T & Partial<ApiError>) | null;
  if (!res.ok) throw new ApiErr(res.status, json?.code ?? 'http_' + res.status, json?.retryAfterSec, json?.error);
  remember(path, json, init.body);
  if (!body) void keepLearn(path, json);
  return json as T;
}

export type Query<T> =
  | { state: 'loading'; data?: undefined; error?: undefined; reload: () => void }
  | { state: 'error'; data?: undefined; error: ApiErr; reload: () => void }
  | { state: 'ready'; data: T; error?: undefined; reload: () => void };

/** Fetches on mount and when `key` changes. Exposes the explicit states every list must render. */
export function useApi<T>(path: string | null): Query<T> {
  const [tick, setTick] = useState(0);
  const [st, setSt] = useState<{ state: 'loading' | 'error' | 'ready'; data?: T; error?: ApiErr }>({ state: 'loading' });
  const reload = useCallback(() => setTick((t) => t + 1), []);
  useEffect(() => {
    if (!path) return;
    let alive = true;
    setSt({ state: 'loading' });
    api<T>(path)
      .then((data) => alive && setSt({ state: 'ready', data }))
      .catch((error: ApiErr) => alive && setSt({ state: 'error', error }));
    return () => {
      alive = false;
    };
  }, [path, tick]);
  return { ...st, reload } as Query<T>;
}
