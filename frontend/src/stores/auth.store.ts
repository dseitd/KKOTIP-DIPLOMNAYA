import { create } from 'zustand';
import { api, setAccessToken } from '@/lib/api';
import { useCartStore } from '@/stores/cart.store';
import type { User, AuthTokens } from '@/types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, pin?: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  refreshAuth: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (email, password, pin) => {
    const tokens = await api.post<AuthTokens>('/auth/login', { email, password, pin: pin?.trim() || undefined });
    setAccessToken(tokens.accessToken);
    await get().fetchProfile();
  },

  register: async (email, password, name) => {
    const tokens = await api.post<AuthTokens>('/auth/register', { email, password, name });
    setAccessToken(tokens.accessToken);
    await get().fetchProfile();
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch { /* ignore */ }
    setAccessToken(null);
    useCartStore.getState().resetCart();
    set({ user: null, isAuthenticated: false });
  },

  fetchProfile: async () => {
    try {
      const user = await api.get<User>('/users/me');
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  refreshAuth: async () => {
    try {
      const tokens = await api.post<AuthTokens>('/auth/refresh');
      setAccessToken(tokens.accessToken);
      await get().fetchProfile();
      return true;
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
      return false;
    }
  },
}));
