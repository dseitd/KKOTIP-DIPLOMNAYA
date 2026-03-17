import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, X, Grid3x3, List } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { Product, PaginatedResponse } from '@/types';

const CATEGORIES = [
  { value: '', label: 'Все' },
  { value: 'hoodies', label: 'Худи' },
  { value: 'tshirts', label: 'Футболки' },
  { value: 'pants', label: 'Штаны' },
  { value: 'outerwear', label: 'Верхняя одежда' },
  { value: 'accessories', label: 'Аксессуары' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Новинки' },
  { value: 'price_asc', label: 'Дешевле' },
  { value: 'price_desc', label: 'Дороже' },
];

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list'); // По умолчанию list для десктопа

  const search = searchParams.get('search') ?? '';
  const category = searchParams.get('category') ?? '';
  const minPrice = searchParams.get('minPrice') ?? '';
  const maxPrice = searchParams.get('maxPrice') ?? '';
  const limitedOnly = searchParams.get('limited') === 'true';
  const sortBy = searchParams.get('sortBy') ?? 'newest';
  const page = parseInt(searchParams.get('page') ?? '1', 10);

  const { data, isLoading } = useQuery({
    queryKey: ['products', { search, category, minPrice, maxPrice, limitedOnly, sortBy, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (limitedOnly) params.set('isLimited', 'true');
      params.set('sortBy', sortBy);
      params.set('page', String(page));
      params.set('limit', '12');
      return api.get<PaginatedResponse<Product>>(`/products?${params}`);
    },
  });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const toggleLimited = () => {
    const next = new URLSearchParams(searchParams);
    if (limitedOnly) next.delete('limited');
    else next.set('limited', 'true');
    next.delete('page');
    setSearchParams(next);
  };

  const products = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background text-foreground"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-10">
        <div className="flex items-center justify-between mb-4 sm:mb-8">
          <h1 className="text-xl sm:text-3xl font-bold font-[family-name:var(--font-display)]">Каталог</h1>
          <div className="flex items-center gap-2">
            {/* View mode toggle - только для десктопа */}
            <div className="hidden sm:flex items-center gap-1 border border-border rounded-lg p-1">
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 rounded transition-colors',
                  viewMode === 'list' ? 'bg-muted' : 'hover:bg-muted/50'
                )}
                title="Список"
              >
                <List size={18} />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 rounded transition-colors',
                  viewMode === 'grid' ? 'bg-muted' : 'hover:bg-muted/50'
                )}
                title="Сетка"
              >
                <Grid3x3 size={18} />
              </button>
            </div>
            
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="md:hidden flex items-center justify-center gap-2 text-sm text-muted-foreground border border-border rounded-lg min-h-[44px] min-w-[44px] px-4 py-2.5 hover:bg-muted active:bg-muted transition-colors touch-manipulation"
            >
              {filtersOpen ? <X size={18} /> : <SlidersHorizontal size={18} />}
              Фильтры
            </button>
          </div>
        </div>

        {/* Mobile: horizontal category pills + sort — только на мобиле */}
        <div className="md:hidden mb-4 space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin -mx-1 px-1">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                onClick={() => updateParam('category', c.value)}
                className={cn(
                  'min-h-[44px] px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors shrink-0 touch-manipulation',
                  category === c.value
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80 active:bg-muted'
                )}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2 flex-wrap">
            {SORT_OPTIONS.map((o) => (
              <button
                key={o.value}
                onClick={() => updateParam('sortBy', o.value)}
                className={cn(
                  'min-h-[44px] px-4 py-2.5 rounded-full text-sm whitespace-nowrap transition-colors touch-manipulation',
                  sortBy === o.value
                    ? 'bg-foreground/10 text-foreground font-medium border-2 border-border'
                    : 'text-muted-foreground hover:text-foreground border-2 border-transparent active:bg-muted'
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile: expandable filters panel */}
        {filtersOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="md:hidden mb-4 p-4 bg-card rounded-xl border border-border space-y-5"
          >
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">Цена</label>
              <div className="flex gap-2">
                <Input type="number" placeholder="От" value={minPrice} onChange={(e) => updateParam('minPrice', e.target.value)} className="bg-muted border-border h-11 text-base min-h-[44px] flex-1" />
                <Input type="number" placeholder="До" value={maxPrice} onChange={(e) => updateParam('maxPrice', e.target.value)} className="bg-muted border-border h-11 text-base min-h-[44px] flex-1" />
              </div>
            </div>
            <label className="flex items-center gap-3 min-h-[44px] cursor-pointer touch-manipulation">
              <input type="checkbox" id="limited-m" checked={limitedOnly} onChange={toggleLimited} className="w-5 h-5 rounded border-border bg-muted shrink-0" />
              <span className="text-sm select-none">Limited only</span>
            </label>
          </motion.div>
        )}

        <div className="flex flex-col md:flex-row gap-5 sm:gap-8">
          {/* Sidebar: планшет и десктоп */}
          <aside className="hidden md:block md:w-64 shrink-0 space-y-6">
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">Категория</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => updateParam('category', c.value)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-sm transition-colors',
                      category === c.value ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">Цена</label>
              <div className="flex gap-2">
                <Input type="number" placeholder="От" value={minPrice} onChange={(e) => updateParam('minPrice', e.target.value)} className="bg-muted border-border" />
                <Input type="number" placeholder="До" value={maxPrice} onChange={(e) => updateParam('maxPrice', e.target.value)} className="bg-muted border-border" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="limited"
                checked={limitedOnly}
                onChange={toggleLimited}
                className="h-4 w-4 rounded border border-border bg-background text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50"
              />
              <label htmlFor="limited" className="text-sm">Limited only</label>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">Сортировка</label>
              <select
                value={sortBy}
                onChange={(e) => updateParam('sortBy', e.target.value)}
                className="w-full h-10 rounded-lg border border-border bg-muted px-3 text-sm"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </aside>

          <main className="flex-1">
            {isLoading ? (
              <>
                {/* Mobile skeletons */}
                <div className="grid grid-cols-2 gap-3 sm:hidden">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <Skeleton key={i} className="aspect-[4/5] rounded-lg" />
                  ))}
                </div>
                {/* Desktop skeletons */}
                <div className="hidden sm:flex flex-col gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-48 rounded-xl" />
                  ))}
                </div>
              </>
            ) : products.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-20 text-center"
              >
                <p className="text-muted-foreground text-base sm:text-lg mb-6">Товары не найдены</p>
                <Button asChild variant="outline">
                  <Link to="/catalog">Сбросить фильтры</Link>
                </Button>
              </motion.div>
            ) : (
              <>
                {/* Mobile: Always Grid view */}
                <div className="grid grid-cols-2 gap-3 sm:hidden">
                  {products.map((product, i) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                    >
                      <ProductCard product={product} variant="grid" />
                    </motion.div>
                  ))}
                </div>

                {/* Tablet & Desktop: Switchable view */}
                {viewMode === 'list' ? (
                  <div className="hidden sm:flex flex-col gap-4">
                    {products.map((product, i) => (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <ProductCard product={product} variant="list" />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="hidden sm:grid sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                    {products.map((product, i) => (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <ProductCard product={product} variant="grid" />
                      </motion.div>
                    ))}
                  </div>
                )}

                {totalPages > 1 && (
                  <nav
                    className="flex items-center justify-center gap-4 mt-12 sm:mt-16"
                    aria-label="Пагинация"
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => {
                        const next = new URLSearchParams(searchParams);
                        next.set('page', String(page - 1));
                        setSearchParams(next);
                      }}
                      className="min-h-[44px] px-4 text-sm border-border text-muted-foreground hover:text-foreground rounded-lg touch-manipulation"
                    >
                      Назад
                    </Button>
                    <span className="flex items-center justify-center min-w-[4rem] text-sm text-muted-foreground tabular-nums">
                      {page} из {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => {
                        const next = new URLSearchParams(searchParams);
                        next.set('page', String(page + 1));
                        setSearchParams(next);
                      }}
                      className="min-h-[44px] px-4 text-sm border-border text-muted-foreground hover:text-foreground rounded-lg touch-manipulation"
                    >
                      Вперёд
                    </Button>
                  </nav>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </motion.div>
  );
}
