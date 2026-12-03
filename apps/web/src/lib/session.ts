import { useEffect, useState } from 'react';
import type { SessionInfo } from '@wizary/shared';
import { api } from './api';

let cached: { session: SessionInfo; maxDevices: number } | null = null;
const subs = new Set<(s: typeof cached) => void>();

export async function refreshSession() {
  try {
    cached = await api<{ session: SessionInfo; maxDevices: number }>('/api/session');
  } catch {
    /* keep the last known value; screens show their own errors */
  }
  subs.forEach((f) => f(cached));
  return cached;
}

export function useSession() {
  const [s, setS] = useState(cached);
  useEffect(() => {
    subs.add(setS);
    if (!cached) void refreshSession();
    return () => void subs.delete(setS);
  }, []);
  return s;
}
