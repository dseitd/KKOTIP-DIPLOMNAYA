import { Link, useNavigate, useLocation } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, User, Menu, X, LogOut, Sun, Moon, Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { useTheme } from '@/contexts/theme.context';
import { useHeroInView } from '@/contexts/hero-in-view.context';
import { cn } from '@/lib/utils';
import { ProductSearch } from '@/components/search/ProductSearch';
import { useSiteStore } from '@/stores/site.store';

export function Header() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { totalQuantity: cartCount } = useCartStore();
  const { theme, toggleTheme } = useTheme();
  const { heroInView } = useHeroInView();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const siteName = useSiteStore((s) => s.siteName);

  /** На главной в герое на мобиле — верхнюю панель скрываем полностью */
  const isHomeHeroMobile = location.pathname === '/' && heroInView;
  /** На мобилке/планшете для этих страниц шапку скрываем (есть BottomNav) */
  const hideOnMobileRoutes = new Set(['/cart', '/login', '/register']);
  const hideHeaderMobile = hideOnMobileRoutes.has(location.pathname);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full border-b border-border/30 bg-background/80 backdrop-blur-2xl',
        (isHomeHeroMobile || hideHeaderMobile) &&
          'max-md:h-0 max-md:min-h-0 max-md:overflow-hidden max-md:border-0 max-md:invisible'
      )}
    >
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        {/* Мобильная версия */}
        <div className="flex flex-col py-2 md:hidden">
          {!isHomeHeroMobile && (
            <>
              <motion.div
                initial={false}
                animate={{
                  height: heroInView ? 0 : 24,
                  opacity: heroInView ? 0 : 1,
                  marginBottom: heroInView ? 0 : 6,
                  overflow: 'hidden',
                }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="flex justify-center items-center shrink-0"
              >
                <Link to="/">
                  <span className="text-sm font-black tracking-tighter text-foreground font-[family-name:var(--font-display)]">
                    {siteName}
                  </span>
                </Link>
              </motion.div>
              <div className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <ProductSearch variant="mobile" />
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="shrink-0 p-2 text-muted-foreground hover:text-foreground transition-colors rounded-full"
                  title={theme === 'dark' ? 'Светлая тема' : 'Темная тема'}
                  aria-label={theme === 'dark' ? 'Светлая тема' : 'Темная тема'}
                >
                  {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Десктоп/планшет: одна строка — поиск по центру */}
        <div className="hidden md:flex h-16 items-center gap-4 relative">
          <div className="flex-1 flex items-center gap-6 min-w-0">
            <button
              className="hidden text-muted-foreground hover:text-foreground shrink-0"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Меню"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <Link to="/" className="flex items-center gap-2 shrink-0 whitespace-nowrap">
              <span className="text-xl font-black tracking-tighter text-foreground font-[family-name:var(--font-display)]">
                {siteName}
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <NavLink to="/catalog">Каталог</NavLink>
              <NavLink to="/brands">Бренды</NavLink>
            </nav>
          </div>

          <div className="flex justify-center min-w-0 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full px-10 pointer-events-none [&>*]:pointer-events-auto">
            <div className="w-full max-w-[320px] mx-auto flex items-center gap-2">
              <ProductSearch variant="desktop" />
              <button
                type="button"
                onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }))}
                className="hidden lg:flex items-center gap-2 shrink-0 h-9 px-3 rounded-xl border border-border/60 bg-background/50 text-muted-foreground hover:text-foreground hover:border-border transition-colors text-xs font-medium"
                title="Открыть меню команд"
              >
                <Search size={13} />
                <span className="hidden xl:inline">Cmd</span>
                <kbd className="px-1 py-0.5 rounded bg-muted text-[10px] font-mono">⌘K</kbd>
              </button>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-end gap-3 min-w-0">
        {/* Кнопки темы, корзины, профиля */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 text-muted-foreground hover:text-foreground transition-colors"
            title={theme === 'dark' ? 'Светлая тема' : 'Темная тема'}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to="/cart"
                className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <ShoppingBag size={20} />
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground"
                  >
                    {cartCount > 99 ? '99+' : cartCount}
                  </motion.span>
                )}
              </Link>

              <Link
                to={user?.role === 'ADMIN' ? '/admin' : user?.role === 'BRAND_OWNER' ? '/dashboard' : '/profile'}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <User size={20} />
              </Link>

              <button
                onClick={() => logout()}
                className="p-2 text-muted-foreground hover:text-destructive transition-colors"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Button size="sm" onClick={() => navigate('/login')}>
              Авторизоваться
            </Button>
          )}
        </div>
        </div>
        </div>
      </div>

      {/* Раскрывающееся меню только для планшетов (lg) — на мобиле не показываем */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="hidden border-t border-border/50 overflow-hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-3">
              <MobileNavLink to="/catalog" onClick={() => setMobileMenuOpen(false)}>Каталог</MobileNavLink>
              <MobileNavLink to="/brands" onClick={() => setMobileMenuOpen(false)}>Бренды</MobileNavLink>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
    >
      {children}
    </Link>
  );
}

function MobileNavLink({ to, children, onClick }: { to: string; children: React.ReactNode; onClick: () => void }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        'px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors',
      )}
    >
      {children}
    </Link>
  );
}
