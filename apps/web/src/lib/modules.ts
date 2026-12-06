// Module switches in the app (ZF). Read once per page load from GET /api/modules; until it answers, the
// registry defaults apply (so nothing flashes for the usual case). Links and screens of a switched-off
// module disappear: `Link` renders nothing and `App` shows the "not available" screen.
// The last answer is kept on the phone (Z27), so with the internet cut on an exam morning the app keeps the
// switches it had instead of falling back to the defaults.
import { useSyncExternalStore } from 'react';
import { DEFAULT_MODULE_STATE, moduleForScreen, type ModuleId, type ModuleState } from '@wizary/shared';

const KEY = 'wz.modules';

function stored(): ModuleState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as ModuleState | null;
    if (!s || typeof s.modules !== 'object' || typeof s.stages !== 'object') return DEFAULT_MODULE_STATE;
    // A module added since the copy was saved takes its default.
    return { modules: { ...DEFAULT_MODULE_STATE.modules, ...s.modules }, stages: s.stages };
  } catch {
    return DEFAULT_MODULE_STATE;
  }
}

let state: ModuleState = stored();
const listeners = new Set<() => void>();

export function refreshModules(): Promise<void> {
  return fetch('/api/modules', { credentials: 'same-origin' })
    .then((r) => (r.ok ? (r.json() as Promise<ModuleState>) : null))
    .then((s) => {
      if (!s) return;
      state = s;
      try {
        localStorage.setItem(KEY, JSON.stringify(s));
      } catch {
        /* private mode: this visit only */
      }
      listeners.forEach((l) => l());
    })
    .catch(() => undefined); // offline: keep the last known switches; the API still refuses what is off
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useModules(): ModuleState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function useModuleOn(id: ModuleId): boolean {
  return useModules().modules[id];
}

/** True when the screen at this path is available (core screens always are). */
export function screenOn(s: ModuleState, path: string): boolean {
  const id = moduleForScreen(path);
  return id === null || s.modules[id];
}
