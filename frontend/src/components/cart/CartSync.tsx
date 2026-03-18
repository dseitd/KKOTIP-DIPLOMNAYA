import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { useWishlistStore } from '@/stores/wishlist.store';

/**
 * При монтировании приложения (авторизованный пользователь) подгружает корзину и избранное,
 * чтобы бейдж в Header/BottomNav и страница товара сразу видели актуальные данные.
 */
export function CartSync() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const fetchWishlistIds = useWishlistStore((s) => s.fetchIds);
  const resetWishlist = useWishlistStore((s) => s.reset);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
      fetchWishlistIds();
    } else {
      resetWishlist();
    }
  }, [isAuthenticated, fetchCart, fetchWishlistIds, resetWishlist]);

  return null;
}
