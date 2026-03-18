import { create } from 'zustand';
import { api } from '@/lib/api';

interface WishlistState {
  ids: Set<string>;
  isLoaded: boolean;
  fetchIds: () => Promise<void>;
  toggle: (productId: string) => Promise<void>;
  reset: () => void;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  ids: new Set(),
  isLoaded: false,

  fetchIds: async () => {
    try {
      const ids = await api.get<string[]>('/wishlist/ids');
      set({ ids: new Set(ids), isLoaded: true });
    } catch {
      set({ isLoaded: true });
    }
  },

  toggle: async (productId: string) => {
    const { ids } = get();
    const wasIn = ids.has(productId);
    // Optimistic update
    set((s) => {
      const next = new Set(s.ids);
      if (wasIn) next.delete(productId);
      else next.add(productId);
      return { ids: next };
    });
    try {
      await api.post(`/wishlist/${productId}`, {});
    } catch {
      // Revert
      set((s) => {
        const next = new Set(s.ids);
        if (wasIn) next.add(productId);
        else next.delete(productId);
        return { ids: next };
      });
    }
  },

  reset: () => set({ ids: new Set(), isLoaded: false }),
}));
