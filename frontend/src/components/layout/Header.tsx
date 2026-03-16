import { Link, useNavigate, useLocation } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, User, Search, Menu, X, LogOut, Sun, Moon, Loader2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { useTheme } from '@/contexts/theme.context';
import { useHeroInView } from '@/contexts/hero-in-view.context';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { Product, PaginatedResponse } from '@/types';

export function Header() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { totalQuantity: cartCount } = useCartStore();
  const { theme, toggleTheme } = useTheme();
  const { heroInView } = useHeroInView();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const desktopSearchRef = useRef<HTMLDivElement>(null);

  /** На главной в герое на мобиле — верхнюю панель скрываем полностью */
  const isHomeHeroMobile = location.pathname === '/' && heroInView;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const { data: suggestionsData, isLoading: suggestionsLoading } = useQuery({
    queryKey: ['search-suggestions', debouncedQuery],
    queryFn: () => {
      const params = new URLSearchParams({ search: debouncedQuery, limit: '6' });
      return api.get<PaginatedResponse<Product>>(`/products?${params}`);
    },
    enabled: debouncedQuery.length >= 2,
    staleTime: 60_000,
  });

  const suggestions = suggestionsData?.items ?? [];

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !mobileSearchRef.current?.contains(target) &&
        !desktopSearchRef.current?.contains(target)
      ) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    if (searchQuery.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    } else {
      navigate('/catalog');
    }
  };

  const closeSuggestions = () => setSearchOpen(false);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full border-b border-border/30 bg-background/80 backdrop-blur-2xl',
        isHomeHeroMobile && 'max-md:h-0 max-md:min-h-0 max-md:overflow-hidden max-md:border-0 max-md:invisible'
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
                    MERCHWORK
                  </span>
                </Link>
              </motion.div>
              <div className="flex items-center gap-2">
                <form onSubmit={handleSearch} className="flex-1 min-w-0">
                  <div ref={mobileSearchRef} className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground z-10" size={18} />
                    <Input
                      placeholder="Поиск..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onFocus={() => setSearchOpen(true)}
                      className="pl-9 pr-3 bg-muted border-border h-9 rounded-full text-sm"
                    />
                    <SearchSuggestionsDropdown
                      open={searchOpen}
                      searchQuery={searchQuery}
                      debouncedQuery={debouncedQuery}
                      suggestions={suggestions}
                      loading={suggestionsLoading}
                      onClose={closeSuggestions}
                      onSelectProduct={() => { setSearchQuery(''); closeSuggestions(); }}
                      onSeeAll={() => { closeSuggestions(); }}
                      compact
                    />
                  </div>
                </form>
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
                MERCHWORK
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <NavLink to="/catalog">Каталог</NavLink>
              <NavLink to="/brands">Бренды</NavLink>
            </nav>
          </div>

          <div className="flex justify-center min-w-0 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full px-10 pointer-events-none [&>*]:pointer-events-auto">
            <form onSubmit={handleSearch} className="w-full max-w-[320px] mx-auto">
              <div ref={desktopSearchRef} className="relative w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground z-10" size={18} />
                <Input
                  placeholder="Поиск..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchOpen(true)}
                  className="pl-10 pr-4 h-10 rounded-full text-sm bg-muted/80 border-border w-full"
                />
                <SearchSuggestionsDropdown
                  open={searchOpen}
                  searchQuery={searchQuery}
                  debouncedQuery={debouncedQuery}
                  suggestions={suggestions}
                  loading={suggestionsLoading}
                  onClose={closeSuggestions}
                  onSelectProduct={() => { setSearchQuery(''); closeSuggestions(); }}
                  onSeeAll={() => { closeSuggestions(); }}
                />
              </div>
            </form>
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

function SearchSuggestionsDropdown({
  open,
  searchQuery,
  debouncedQuery,
  suggestions,
  loading,
  onClose,
  onSelectProduct,
  onSeeAll,
  compact = false,
}: {
  open: boolean;
  searchQuery: string;
  debouncedQuery: string;
  suggestions: Product[];
  loading: boolean;
  onClose: () => void;
  onSelectProduct: () => void;
  onSeeAll: () => void;
  compact?: boolean;
}) {
  const catalogSearchUrl = searchQuery.trim()
    ? `/catalog?search=${encodeURIComponent(searchQuery.trim())}`
    : '/catalog';

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.15 }}
        className="absolute left-0 right-0 top-full z-50 mt-1 rounded-xl border border-border bg-background shadow-xl overflow-hidden"
      >
        <div className={cn('max-h-[70vh] overflow-y-auto', compact ? 'max-h-[60vh]' : '')}>
          {searchQuery.length > 0 && searchQuery.length < 2 && (
            <div className="px-3 py-4 text-sm text-muted-foreground text-center">
              Введите минимум 2 символа
            </div>
          )}
          {searchQuery.length >= 2 && loading && (
            <div className="flex items-center justify-center gap-2 px-3 py-6 text-muted-foreground">
              <Loader2 size={18} className="animate-spin" />
              <span className="text-sm">Поиск...</span>
            </div>
          )}
          {searchQuery.length >= 2 && !loading && suggestions.length > 0 && (
            <ul className="py-1">
              {suggestions.map((product) => {
                const brandSlug = product.brand?.slug ?? 'brand';
                const href = `/product/${brandSlug}/${product.slug}`;
                const img = product.images?.[0];
                return (
                  <li key={product.id}>
                    <Link
                      to={href}
                      onClick={onSelectProduct}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-muted',
                        compact ? 'py-2.5' : 'py-3'
                      )}
                    >
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {img ? (
                          <img src={img} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-muted-foreground text-xs" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={cn('font-medium text-foreground truncate', compact ? 'text-xs' : 'text-sm')}>
                          {product.name}
                        </p>
                        {product.brand?.name && (
                          <p className="text-xs text-muted-foreground truncate">{product.brand.name}</p>
                        )}
                      </div>
                      <span className={cn('shrink-0 font-medium text-primary', compact ? 'text-xs' : 'text-sm')}>
                        {product.price.toLocaleString('ru-RU')} ₽
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {searchQuery.length >= 2 && !loading && debouncedQuery.length >= 2 && suggestions.length === 0 && (
            <div className="px-3 py-4 text-sm text-muted-foreground text-center">
              Ничего не найдено
            </div>
          )}
          {(searchQuery.length >= 2 || suggestions.length > 0) && (
            <div className="border-t border-border">
              <Link
                to={catalogSearchUrl}
                onClick={onSeeAll}
                className="block px-3 py-2.5 text-center text-sm font-medium text-primary hover:bg-muted transition-colors"
              >
                {searchQuery.trim() ? `Все результаты по запросу «${searchQuery.trim()}»` : 'Перейти в каталог'}
              </Link>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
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
