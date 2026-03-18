import { useLocation } from 'react-router';
import { useHeroInView } from '@/contexts/hero-in-view.context';
import { useCartStore } from '@/stores/cart.store';

/**
 * Returns true when the mobile BottomNav is currently rendered.
 * Mirrors the visibility conditions in BottomNav.tsx.
 */
export function useBottomNavVisible(): boolean {
  const location = useLocation();
  const { heroInView } = useHeroInView();
  const cartCount = useCartStore((s) => s.totalQuantity);

  if (location.pathname === '/' && heroInView) return false;
  if (location.pathname === '/register') return false;
  if (location.pathname === '/cart' && cartCount > 0) return false;

  return true;
}
