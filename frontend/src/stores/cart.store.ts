import { create } from 'zustand';
import { api } from '@/lib/api';
import type { CartItem } from '@/types';

interface CartState {
  items: CartItem[];
  isLoading: boolean;
  total: number;
  count: number;
  /** Сумма quantity по всем позициям (для бейджа "всего штук") */
  totalQuantity: number;
  fetchCart: () => Promise<void>;
  addItem: (productId: string, quantity: number, size?: string, color?: string) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  clearCart: () => Promise<void>;
  /** Сброс стора без API (при выходе из аккаунта) */
  resetCart: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isLoading: false,
  total: 0,
  count: 0,
  totalQuantity: 0,

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const items = await api.get<CartItem[]>('/cart');
      const total = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
      const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
      set({ items, total, count: items.length, totalQuantity, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  resetCart: () => {
    set({ items: [], total: 0, count: 0, totalQuantity: 0 });
  },

  addItem: async (productId, quantity, size, color) => {
    await api.post('/cart', { productId, quantity, size, color });
    await get().fetchCart();
  },

  updateItem: async (itemId, quantity) => {
    const item = get().items.find((i) => i.id === itemId);
    if (!item || quantity < 1) return;
    await api.post('/cart', {
      productId: item.productId,
      quantity,
      size: item.size,
      color: item.color,
    });
    await get().fetchCart();
  },

  removeItem: async (id) => {
    await api.delete(`/cart/${id}`);
    await get().fetchCart();
  },

  clearCart: async () => {
    await api.delete('/cart');
    set({ items: [], total: 0, count: 0, totalQuantity: 0 });
  },
}));
