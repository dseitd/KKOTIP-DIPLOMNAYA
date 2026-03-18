import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, X, Grid3x3, List, Search } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { Product, PaginatedResponse, Brand } from '@/types';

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
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '');

  const search = searchParams.get('search') ?? '';
  const category = searchParams.get('category') ?? '';
  const brandId = searchParams.get('brandId') ?? '';
  const minPrice = searchParams.get('minPrice') ?? '';
  const maxPrice = searchParams.get('maxPrice') ?? '';
  const limitedOnly = searchParams.get('limited') === 'true';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const sortBy = searchParams.get('sortBy') ?? 'newest';
  const page = parseInt(searchParams.get('page') ?? '1', 10);

  // Загружаем бренды для фильтра
  const { data: brands } = useQuery({
    queryKey: ['brands'],
    queryFn: () => api.get<Brand[]>('/brands'),
    staleTime: 10 * 60_000,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['products', { search, category, brandId, minPrice, maxPrice, limitedOnly, inStockOnly, sortBy, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (brandId) params.set('brandId', brandId);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (limitedOnly) params.set('isLimited', 'true');
      if (inStockOnly) params.set('inStock', 'true');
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam('search', searchInput);
  };

  const toggleLimited = () => {
    const next = new URLSearchParams(searchParams);
    if (limitedOnly) next.delete('limited');
    else next.set('limited', 'true');
    next.delete('page');
    setSearchParams(next);
  };

  const toggleInStock = () => {
    const next = new URLSearchParams(searchParams);
    if (inStockOnly) next.delete('inStock');
    else next.set('inStock', 'true');
    next.delete('page');
    setSearchParams(next);
  };

  const activeFiltersCount = [category, brandId, minPrice, maxPrice, limitedOnly ? '1' : '', inStockOnly ? '1' : ''].filter(Boolean).length;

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

        {/* Header row */}
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h1 className="text-xl sm:text-3xl font-bold font-[family-name:var(--font-display)]">Каталог</h1>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1 border border-border rounded-xl p-1">
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  viewMode === 'list' ? 'bg-muted' : 'hover:bg-muted/50'
                )}
                title="Список"
              >
                <List size={18} />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  viewMode === 'grid' ? 'bg-muted' : 'hover:bg-muted/50'
                )}
                title="Сетка"
              >
                <Grid3x3 size={18} />
              </button>
            </div>

            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={cn(
                'md:hidden flex items-center justify-center gap-2 text-sm border rounded-lg min-h-[44px] min-w-[44px] px-4 py-2.5 transition-colors touch-manipulation',
                filtersOpen ? 'border-foreground/30 text-foreground bg-muted' : 'border-border text-muted-foreground hover:bg-muted'
              )}
            >
              {filtersOpen ? <X size={18} /> : <SlidersHorizontal size={18} />}
              Фильтры
              {activeFiltersCount > 0 && (
                <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-foreground text-background text-[10px] font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Поиск — полная ширина */}
        <form onSubmit={handleSearch} className="mb-4 sm:mb-6 flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              placeholder="Поиск товаров..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9 bg-card border-border"
            />
          </div>
          <Button type="submit" variant="outline" className="shrink-0">
            Найти
          </Button>
        </form>

        {/* Mobile: horizontal category pills */}
        <div className="md:hidden mb-4 space-y-3">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin -mx-1 px-1">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                onClick={() => updateParam('category', c.value)}
                className={cn(
                  'min-h-[40px] px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors shrink-0 touch-manipulation',
                  category === c.value
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80 active:bg-muted'
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {SORT_OPTIONS.map((o) => (
              <button
                key={o.value}
                onClick={() => updateParam('sortBy', o.value)}
                className={cn(
                  'min-h-[40px] px-4 py-2 rounded-full text-sm whitespace-nowrap transition-colors touch-manipulation shrink-0',
                  sortBy === o.value
                    ? 'bg-foreground/10 text-foreground font-medium border border-border'
                    : 'text-muted-foreground border border-transparent hover:text-foreground'
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile expandable filters */}
        <AnimatePresence>
          {filtersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden md:hidden mb-4"
            >
              <div className="p-4 bg-card rounded-xl border border-border space-y-5">
                {/* Brand filter mobile */}
                {brands && brands.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">Бренд</label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => updateParam('brandId', '')}
                        className={cn(
                          'px-3 py-1.5 rounded-full text-sm transition-colors',
                          !brandId ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'
                        )}
                      >
                        Все
                      </button>
                      {brands.map((b) => (
                        <button
                          key={b.id}
                          onClick={() => updateParam('brandId', b.id)}
                          className={cn(
                            'px-3 py-1.5 rounded-full text-sm transition-colors',
                            brandId === b.id ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'
                          )}
                        >
                          {b.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">Цена</label>
                  <div className="flex gap-2">
                    <Input type="number" placeholder="От" value={minPrice} onChange={(e) => updateParam('minPrice', e.target.value)} className="bg-muted border-border h-11 text-base flex-1" />
                    <Input type="number" placeholder="До" value={maxPrice} onChange={(e) => updateParam('maxPrice', e.target.value)} className="bg-muted border-border h-11 text-base flex-1" />
                  </div>
                </div>
                <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
                  <input type="checkbox" checked={inStockOnly} onChange={toggleInStock} className="w-5 h-5 accent-primary" />
                  <span className="text-sm select-none">Только в наличии</span>
                </label>
                <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
                  <input type="checkbox" checked={limitedOnly} onChange={toggleLimited} className="w-5 h-5 accent-primary" />
                  <span className="text-sm select-none">Limited only</span>
                </label>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col md:flex-row gap-5 sm:gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden md:block md:w-56 shrink-0 space-y-6">
            {/* Бренд */}
            {brands && brands.length > 0 && (
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-2.5 block uppercase tracking-wider">Бренд</label>
                <div className="space-y-1">
                  <button
                    onClick={() => updateParam('brandId', '')}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                      !brandId ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                    )}
                  >
                    Все бренды
                  </button>
                  {brands.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => updateParam('brandId', b.id)}
                      className={cn(
                        'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between gap-2',
                        brandId === b.id ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                      )}
                    >
                      <span className="truncate">{b.name}</span>
                      <span className="text-xs text-muted-foreground/60 shrink-0">{b._count?.products}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Категория */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-2.5 block uppercase tracking-wider">Категория</label>
              <div className="space-y-1">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => updateParam('category', c.value)}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                      category === c.value ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Цена */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-2.5 block uppercase tracking-wider">Цена</label>
              <div className="flex gap-2">
                <Input type="number" placeholder="От" value={minPrice} onChange={(e) => updateParam('minPrice', e.target.value)} className="bg-muted border-border text-sm" />
                <Input type="number" placeholder="До" value={maxPrice} onChange={(e) => updateParam('maxPrice', e.target.value)} className="bg-muted border-border text-sm" />
              </div>
            </div>

            {/* In stock only */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={inStockOnly} onChange={toggleInStock} className="h-4 w-4 accent-primary" />
              <span className="text-sm text-muted-foreground">Только в наличии</span>
            </label>

            {/* Limited */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={limitedOnly} onChange={toggleLimited} className="h-4 w-4 accent-primary" />
              <span className="text-sm text-muted-foreground">Limited only</span>
            </label>

            {/* Сортировка */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-2.5 block uppercase tracking-wider">Сортировка</label>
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

            {/* Сбросить */}
            {activeFiltersCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => {
                  setSearchParams(new URLSearchParams());
                  setSearchInput('');
                }}
              >
                Сбросить фильтры ({activeFiltersCount})
              </Button>
            )}
          </aside>

          {/* Products grid */}
          <main className="flex-1">
            {/* Results count */}
            {!isLoading && (
              <p className="text-xs text-muted-foreground mb-4">
                {data?.total ?? 0} товаров
              </p>
            )}

            {isLoading ? (
              <>
                <div className="grid grid-cols-2 gap-3 sm:hidden">
                  {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="aspect-[4/5] rounded-xl" />)}
                </div>
                <div className="hidden sm:flex flex-col gap-4">
                  {[1,2,3,4].map(i => <Skeleton key={i} className="h-48 rounded-2xl" />)}
                </div>
              </>
            ) : products.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-20 text-center">
                <p className="text-4xl mb-4">🔍</p>
                <p className="text-muted-foreground text-base sm:text-lg mb-6">Товары не найдены</p>
                <Button variant="outline" onClick={() => { setSearchParams(new URLSearchParams()); setSearchInput(''); }}>
                  Сбросить фильтры
                </Button>
              </motion.div>
            ) : (
              <>
                {/* Mobile: always grid */}
                <div className="grid grid-cols-2 gap-3 sm:hidden">
                  {products.map((product, i) => (
                    <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                      <ProductCard product={product} variant="grid" />
                    </motion.div>
                  ))}
                </div>

                {/* Desktop: switchable */}
                {viewMode === 'list' ? (
                  <div className="hidden sm:flex flex-col gap-4">
                    {products.map((product, i) => (
                      <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                        <ProductCard product={product} variant="list" />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="hidden sm:grid sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                    {products.map((product, i) => (
                      <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                        <ProductCard product={product} variant="grid" />
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav className="flex items-center justify-center gap-4 mt-12 sm:mt-16" aria-label="Пагинация">
                    <Button
                      variant="outline" size="sm" disabled={page <= 1}
                      onClick={() => { const next = new URLSearchParams(searchParams); next.set('page', String(page - 1)); setSearchParams(next); }}
                      className="min-h-[44px] px-4 text-sm border-border touch-manipulation"
                    >
                      Назад
                    </Button>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {page} / {totalPages}
                    </span>
                    <Button
                      variant="outline" size="sm" disabled={page >= totalPages}
                      onClick={() => { const next = new URLSearchParams(searchParams); next.set('page', String(page + 1)); setSearchParams(next); }}
                      className="min-h-[44px] px-4 text-sm border-border touch-manipulation"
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
