import { createInitialStore, STORE_VERSION } from '@/data/seeds';
import type { PlatformStore } from '@/types';

const STORAGE_KEY = 'kr_interior360_demo_store_v1';

export function loadStore(): PlatformStore {
  if (typeof window === 'undefined') {
    return createInitialStore();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialStore();
      saveStore(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<PlatformStore>;
    if (!parsed || parsed.version !== STORE_VERSION || !Array.isArray(parsed.tenants)) {
      const fresh = createInitialStore();
      saveStore(fresh);
      return fresh;
    }
    return parsed as PlatformStore;
  } catch {
    return createInitialStore();
  }
}

export function saveStore(store: PlatformStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors in private browsing mode.
  }
}

export function resetStore(): PlatformStore {
  const fresh = createInitialStore();
  saveStore(fresh);
  return fresh;
}
