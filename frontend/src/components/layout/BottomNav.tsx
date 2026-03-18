import { Link, useLocation, useNavigate } from 'react-router';
import { ChevronLeft, Home, ShoppingBag, User } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { useHeroInView } from '@/contexts/hero-in-view.context';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useFooterInView } from '@/contexts/footer-in-view.context';
import { useProductActionBar } from '@/contexts/product-action-bar.context';
import { useSiteStore } from '@/stores/site.store';

function CatalogIcon({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M18.5 18.5L21 21M4 6H20M4 12H8M4 18H8M11 15C11 16.0609 11.4214 17.0783 12.1716 17.8284C12.9217 18.5786 13.9391 19 15 19C16.0609 19 17.0783 18.5786 17.8284 17.8284C18.5786 17.0783 19 16.0609 19 15C19 13.9391 18.5786 12.9217 17.8284 12.1716C17.0783 11.4214 16.0609 11 15 11C13.9391 11 12.9217 11.4214 12.1716 12.1716C11.4214 12.9217 11 13.9391 11 15Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}


export function BottomNav() {
  const siteName = useSiteStore((s) => s.siteName);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const { totalQuantity: cartCount } = useCartStore();
  const { heroInView } = useHeroInView();
  const { footerInView } = useFooterInView();
  const { state: productAction } = useProductActionBar();

  const profileLink = isAuthenticated
    ? user?.role === 'ADMIN'
      ? '/admin'
      : user?.role === 'BRAND_OWNER'
        ? '/dashboard'
        : '/profile'
    : '/login';

  const profileOrLogin = isAuthenticated
    ? { to: profileLink, label: user?.role === 'ADMIN' ? 'Админ' : user?.role === 'BRAND_OWNER' ? 'Кабинет' : 'Профиль', icon: User }
    : { to: '/login', label: 'Авторизоваться', icon: User };

  /** На главной в блоке героя — нижнюю панель не показываем */
  if (location.pathname === '/' && heroInView) {
    return null;
  }

  /** На регистрации прячем нижнюю панель на телефоне/планшете */
  if (location.pathname === '/register') {
    return null;
  }

  /** На корзине, если есть товары — вместо BottomNav показываем checkout-bar из CartPage */
  if (location.pathname === '/cart' && cartCount > 0) {
    return null;
  }

  const isProductPage = location.pathname.startsWith('/product/');
  const showProductAction = isProductPage && productAction.enabled;

  const mainItems = [
    { to: '/', label: 'Главная', icon: Home },
    { to: '/catalog', label: 'Каталог', icon: CatalogIcon },
    { to: '/cart', label: 'Корзина', icon: ShoppingBag, showBadge: true },
    profileOrLogin,
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-border/30 bg-background/95 backdrop-blur-2xl"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 8px)' }}
    >
      <div className="flex items-center justify-around h-14">
        {showProductAction ? (
          <div className="w-full h-full flex items-center justify-between px-4">
            <button
              type="button"
              onClick={() => {
                if (window.history.length > 1) navigate(-1);
                else navigate('/');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-foreground"
            >
              <ChevronLeft size={20} />
              <span>Назад</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={!productAction.canAdd && !productAction.inCart}
                onClick={async () => {
                  if (productAction.inCart) {
                    navigate('/cart');
                    return;
                  }
                  await productAction.onAddToCart?.();
                }}
                className={cn(
                  'relative inline-flex items-center gap-2 rounded-xl px-4 h-10 font-bold text-sm transition-opacity',
                  productAction.inCart || productAction.canAdd
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground opacity-60 cursor-not-allowed'
                )}
              >
                <ShoppingBag size={18} />
                <span>{productAction.inCart ? 'В корзине' : 'В корзину'}</span>
              </button>
            </div>
          </div>
        ) : footerInView ? (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-2xl font-black tracking-tighter text-foreground font-[family-name:var(--font-display)]">
              {siteName}
            </span>
          </div>
        ) : (
          <>
            {mainItems.map((item) => {
              const isActive =
                location.pathname === item.to ||
                (item.to === '/admin' && location.pathname.startsWith('/admin')) ||
                (item.to === '/dashboard' && location.pathname.startsWith('/dashboard')) ||
                (item.to === '/profile' && location.pathname.startsWith('/profile')) ||
                (item.to === '/brands' && location.pathname.startsWith('/brands'));
              const Icon = item.icon;
              const badge = 'showBadge' in item && item.showBadge && cartCount > 0;

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'flex flex-col items-center justify-center gap-0.5 flex-1 py-2 text-xs font-medium transition-colors min-w-0',
                    isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <span className="relative inline-flex">
                    <Icon size={item.to === '/catalog' ? 26 : 22} strokeWidth={isActive ? 2.5 : 2} />
                    {badge && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
                      >
                        {cartCount > 99 ? '99+' : cartCount}
                      </motion.span>
                    )}
                  </span>
                  <span className="truncate max-w-[64px]">{item.label}</span>
                </Link>
              );
            })}
          </>
        )}
      </div>
    </nav>
  );
}
