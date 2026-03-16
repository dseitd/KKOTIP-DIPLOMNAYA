import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';

/**
 * При монтировании приложения (авторизованный пользователь) подгружает корзину,
 * чтобы бейдж в Header/BottomNav и страница товара сразу видели актуальные данные.
 */
export function CartSync() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const fetchCart = useCartStore((s) => s.fetchCart);

  useEffect(() => {
    if (isAuthenticated) fetchCart();
  }, [isAuthenticated, fetchCart]);

  return null;
}
