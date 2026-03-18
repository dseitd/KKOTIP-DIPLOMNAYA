import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const DEFAULT_SITE_NAME = 'MERCHWORK';

function safeStorage() {
  if (typeof window === 'undefined') return undefined;
  try {
    // Touch localStorage to ensure it works (Safari private mode can throw)
    const k = '__mw_test__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return window.localStorage;
  } catch {
    // fallback: in-memory (no persistence, but UI updates will still work)
    const mem = new Map<string, string>();
    return {
      getItem: (key: string) => (mem.has(key) ? mem.get(key)! : null),
      setItem: (key: string, value: string) => {
        mem.set(key, value);
      },
      removeItem: (key: string) => {
        mem.delete(key);
      },
    };
  }
}

interface SiteState {
  siteName: string;
  setSiteName: (name: string) => void;
}

export const useSiteStore = create<SiteState>()(
  persist(
    (set) => ({
      siteName: DEFAULT_SITE_NAME,
      setSiteName: (name) => {
        const next = (name || DEFAULT_SITE_NAME).trim().slice(0, 60);
        set({ siteName: next });
        if (typeof document !== 'undefined') document.title = next;
      },
    }),
    {
      name: 'merchwork_site',
      storage: createJSONStorage(() => safeStorage() as Storage),
      partialize: (s) => ({ siteName: s.siteName }),
      version: 1,
    },
  ),
);


