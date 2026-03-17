import { Link, useLocation, useNavigate } from 'react-router';
import { ChevronLeft, Home, ShoppingBag, User } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { useHeroInView } from '@/contexts/hero-in-view.context';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useFooterInView } from '@/contexts/footer-in-view.context';
import { useProductActionBar } from '@/contexts/product-action-bar.context';
import { useEffect } from 'react';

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

function BrandsIcon({ size = 22, className }: { size?: number; className?: string }) {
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
        d="M11 11.5V10.5C11 10.1022 11.158 9.72064 11.4393 9.43934C11.7206 9.15804 12.1022 9 12.5 9C12.8978 9 13.2794 9.15804 13.5607 9.43934C13.842 9.72064 14 10.1022 14 10.5V12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.9999 12V5.5C16.9999 5.10218 17.1579 4.72064 17.4392 4.43934C17.7205 4.15804 18.1021 4 18.4999 4C18.8977 4 19.2793 4.15804 19.5606 4.43934C19.8419 4.72064 19.9999 5.10218 19.9999 5.5V16C19.9999 17.5913 19.3678 19.1174 18.2425 20.2426C17.1173 21.3679 15.5912 22 13.9999 22H11.9999H12.2079C11.2142 22.0002 10.2361 21.7535 9.36132 21.2823C8.48652 20.811 7.74246 20.1299 7.19594 19.3L6.99994 19C6.68794 18.5213 5.59261 16.612 3.71394 13.272C3.52239 12.9315 3.47122 12.5298 3.57132 12.1522C3.67142 11.7745 3.91489 11.4509 4.24994 11.25C4.60697 11.0364 5.02505 10.9479 5.438 10.9986C5.85096 11.0494 6.23521 11.2363 6.52994 11.53L7.99994 13"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 10.5C14 10.1022 14.158 9.72064 14.4393 9.43934C14.7206 9.15804 15.1022 9 15.5 9C15.8978 9 16.2794 9.15804 16.5607 9.43934C16.842 9.72064 17 10.1022 17 10.5V12M8 13V4.5C8 4.10218 8.15804 3.72064 8.43934 3.43934C8.72064 3.15804 9.10218 3 9.5 3C9.89782 3 10.2794 3.15804 10.5607 3.43934C10.842 3.72064 11 4.10218 11 4.5V12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BottomNav() {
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
              MERCHWORK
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
