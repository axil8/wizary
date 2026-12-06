// Module switches in the app (ZF). Read once per page load from GET /api/modules; until it answers, the
// registry defaults apply (so nothing flashes for the usual case). Links and screens of a switched-off
// module disappear: `Link` renders nothing and `App` shows the "not available" screen.
import { useSyncExternalStore } from 'react';
import { DEFAULT_MODULE_STATE, moduleForScreen, type ModuleId, type ModuleState } from '@wizary/shared';

let state: ModuleState = DEFAULT_MODULE_STATE;
const listeners = new Set<() => void>();

export function refreshModules(): Promise<void> {
  return fetch('/api/modules', { credentials: 'same-origin' })
    .then((r) => (r.ok ? (r.json() as Promise<ModuleState>) : null))
    .then((s) => {
      if (!s) return;
      state = s;
      listeners.forEach((l) => l());
    })
    .catch(() => undefined); // offline: keep the defaults; the API still refuses what is off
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
