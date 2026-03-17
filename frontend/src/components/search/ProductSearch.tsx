import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { Brand, PaginatedResponse, Product } from '@/types';

type Variant = 'mobile' | 'desktop' | 'hero';

export function ProductSearch({
  variant = 'mobile',
  placeholder = 'Поиск...',
  autoFocus = false,
  className,
}: {
  variant?: Variant;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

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

  const { data: brandSuggestions = [], isLoading: brandsLoading } = useQuery({
    queryKey: ['search-suggestions-brands', debouncedQuery],
    queryFn: () => {
      const params = new URLSearchParams({ search: debouncedQuery, limit: '6' });
      return api.get<Brand[]>(`/brands?${params}`);
    },
    enabled: debouncedQuery.length >= 2,
    staleTime: 60_000,
  });

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!containerRef.current?.contains(target)) setSearchOpen(false);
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

  const inputClassName =
    variant === 'desktop'
      ? 'pl-10 pr-4 h-10 rounded-full text-sm bg-muted/80 border-border w-full'
      : variant === 'hero'
        ? 'pl-9 pr-3 bg-background/60 backdrop-blur border-border h-10 rounded-full text-sm'
        : 'pl-9 pr-3 bg-muted border-border h-9 rounded-full text-sm';

  const iconClassName =
    variant === 'desktop' ? 'left-3.5' : 'left-3';

  const compact = variant !== 'desktop';

  return (
    <form onSubmit={handleSearch} className={cn('w-full', className)}>
      <div ref={containerRef} className="relative w-full">
        <Search
          className={cn(
            'absolute top-1/2 -translate-y-1/2 text-muted-foreground z-10',
            iconClassName,
          )}
          size={18}
        />
        <Input
          placeholder={placeholder}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setSearchOpen(true)}
          autoFocus={autoFocus}
          className={inputClassName}
        />
        <SearchSuggestionsDropdown
          open={searchOpen}
          searchQuery={searchQuery}
          debouncedQuery={debouncedQuery}
          brandSuggestions={brandSuggestions}
          suggestions={suggestions}
          loading={suggestionsLoading || brandsLoading}
          onClose={() => setSearchOpen(false)}
          onSelectProduct={() => {
            setSearchQuery('');
            setSearchOpen(false);
          }}
          onSeeAll={() => setSearchOpen(false)}
          compact={compact}
        />
      </div>
    </form>
  );
}

function SearchSuggestionsDropdown({
  open,
  searchQuery,
  debouncedQuery,
  brandSuggestions,
  suggestions,
  loading,
  onSelectProduct,
  onSeeAll,
  compact = false,
}: {
  open: boolean;
  searchQuery: string;
  debouncedQuery: string;
  brandSuggestions: Brand[];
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
          {searchQuery.length >= 2 && !loading && brandSuggestions.length > 0 && (
            <div className="py-1">
              <div className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Бренды
              </div>
              <ul className="py-1">
                {brandSuggestions.map((brand) => (
                  <li key={brand.id}>
                    <Link
                      to={`/brand/${brand.slug}`}
                      onClick={onSelectProduct}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-muted',
                        compact ? 'py-2.5' : 'py-3',
                      )}
                    >
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted flex items-center justify-center">
                        {brand.logo ? (
                          <img src={brand.logo} alt="" className="h-full w-full object-contain p-1.5" />
                        ) : (
                          <span className="text-sm font-bold text-foreground">{brand.name[0]}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={cn('font-medium text-foreground truncate', compact ? 'text-xs' : 'text-sm')}>
                          {brand.name}
                        </p>
                        {brand._count?.products != null && (
                          <p className="text-xs text-muted-foreground truncate">
                            {brand._count.products} товаров
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="border-t border-border/70" />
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
                        compact ? 'py-2.5' : 'py-3',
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
          {searchQuery.length >= 2 &&
            !loading &&
            debouncedQuery.length >= 2 &&
            suggestions.length === 0 &&
            brandSuggestions.length === 0 && (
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
                {searchQuery.trim()
                  ? `Все результаты по запросу «${searchQuery.trim()}»`
                  : 'Перейти в каталог'}
              </Link>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

