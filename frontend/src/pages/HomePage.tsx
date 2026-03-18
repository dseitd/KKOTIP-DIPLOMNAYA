import { useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useHeroInView } from '@/contexts/hero-in-view.context';
import { ProductSearch } from '@/components/search/ProductSearch';
import { cn } from '@/lib/utils';
import { useSiteStore } from '@/stores/site.store';
import type { PageSection, Product, Brand } from '@/types';

const DEFAULT_HOME_SECTIONS: PageSection[] = [
  { id: 'hero-1', type: 'hero', props: { title: 'MERCHWORK', subtitle: 'Весь мерч в одном месте', description: 'Находи уникальный мерч от независимых брендов и музыкальных исполнителей', ctaText: 'Каталог', ctaLink: '/catalog' } },
  { id: 'marquee-1', type: 'marquee', props: {} },
  { id: 'featured-1', type: 'featuredProducts', props: { title: 'Горячие новинки', limit: 8 } },
  { id: 'stats-1', type: 'stats', props: {} },
  { id: 'brands-1', type: 'brandsShowcase', props: { title: 'Бренды на MERCHWORK' } },
];

/* ─── Marquee / Бегущая строка ─── */
function MarqueeSection() {
  const siteName = useSiteStore((s) => s.siteName);
  const items = ['НОВЫЕ ДРОПЫ', 'ЛИМИТИРОВАННЫЕ КОЛЛЕКЦИИ', 'ЭКСКЛЮЗИВНЫЙ МЕРЧ', 'СТРИТВИР', 'НЕЗАВИСИМЫЕ БРЕНДЫ', siteName];
  const row = items.map((t, i) => (
    <span key={i} className="flex items-center gap-6 sm:gap-10">
      <span className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight uppercase font-[family-name:var(--font-display)] whitespace-nowrap">
        {t}
      </span>
      <span className="text-muted-foreground/40 text-xl sm:text-3xl select-none">/</span>
    </span>
  ));

  return (
    <div className="relative overflow-hidden border-y border-border/30 bg-muted/30 py-4 sm:py-6">
      <div className="flex animate-marquee gap-6 sm:gap-10">
        {row}{row}
      </div>
    </div>
  );
}

/* ─── Stats section ─── */
function StatsSection() {
  const { data } = useQuery({
    queryKey: ['stats', 'overview'],
    queryFn: () => api.get<{ brands: number; products: number; delivery: string }>('/stats/overview'),
    staleTime: 60_000,
    retry: 1,
  });

  const brandsValue = data?.brands != null ? String(data.brands) : '—';
  const productsValue = data?.products != null ? String(data.products) : '—';
  const deliveryValue = data?.delivery ?? 'РФ';

  const stats = [
    { value: brandsValue, label: 'Бренда' },
    { value: productsValue, label: 'Товаров' },
    { value: deliveryValue, label: 'Доставка' },
  ];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="py-10 sm:py-16 px-3 sm:px-6"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-3 gap-3 sm:gap-8">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center p-4 sm:p-8 rounded-2xl border border-border/50 bg-card/50"
          >
            <div className="text-3xl sm:text-5xl font-extrabold text-foreground font-[family-name:var(--font-display)] tracking-tight">
              {s.value}
            </div>
            <div className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-muted-foreground uppercase tracking-widest font-medium">
              {s.label}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}

/* ─── Hero ─── */
function HeroSection({ props }: { props: Record<string, unknown> }) {
  const siteName = useSiteStore((s) => s.siteName);
  const title = (props.title as string) ?? siteName;
  const subtitle = (props.subtitle as string) ?? 'Весь мерч в одном месте';
  const description = (props.description as string) ?? '';
  const ctaText = (props.ctaText as string) ?? 'Каталог';
  const ctaLink = (props.ctaLink as string) ?? '/catalog';
  const { setHeroInView } = useHeroInView();
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { amount: 0.2 });

  useEffect(() => {
    setHeroInView(isInView);
    return () => setHeroInView(false);
  }, [isInView, setHeroInView]);

  return (
    <motion.section
      ref={sectionRef}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      className="relative min-h-[78vh] sm:min-h-[92vh] flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Mobile/Tablet (md:hidden): search bar when header is hidden over hero */}
      <div className="absolute top-0 left-0 right-0 z-20 px-4 pt-4 md:hidden">
        <ProductSearch variant="hero" />
      </div>

      {/* Градиентный фон */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-muted to-background" />
      {/* Радиальный градиент */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(255,255,255,0.06),transparent)]" />
      {/* Сетка */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-[0.07]" />

      <div className="relative z-10 text-center px-4 sm:px-6 max-w-4xl mx-auto pt-20 sm:pt-24 md:pt-0">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-4xl sm:text-6xl md:text-8xl font-extrabold tracking-tighter text-foreground uppercase font-[family-name:var(--font-display)]"
        >
          {title}
        </motion.h1>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
          className="mt-3 sm:mt-4 inline-block"
        >
          <p className="text-sm sm:text-xl md:text-2xl font-bold tracking-widest uppercase text-foreground">
            {subtitle}
          </p>
        </motion.div>
        {description && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="mt-4 sm:mt-6 text-muted-foreground text-sm sm:text-lg max-w-2xl mx-auto"
          >
            {description}
          </motion.p>
        )}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="mt-6 sm:mt-10"
        >
          <Button asChild size="lg" className="sm:h-14 sm:px-10 sm:text-lg font-bold">
            <Link to={ctaLink}>{ctaText}</Link>
          </Button>
        </motion.div>
      </div>
    </motion.section>
  );
}

/* ─── Featured Products ─── */
function FeaturedProductsSection({ props }: { props: Record<string, unknown> }) {
  const title = (props.title as string) ?? 'Горячие новинки';
  const { data: products, isLoading, isError } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => api.get<Product[]>('/products/featured'),
    retry: 2,
  });

  if (isLoading) {
    return (
      <section className="py-10 sm:py-16 px-3 sm:px-6">
        <Skeleton className="h-8 sm:h-10 w-40 sm:w-48 mb-6 sm:mb-10 mx-auto sm:mx-0 max-w-6xl sm:ml-[calc((100%-72rem)/2)]" />
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 max-w-6xl mx-auto">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="aspect-[4/5] rounded-lg sm:rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="py-10 sm:py-16 px-3 sm:px-6">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-muted-foreground">Не удалось загрузить товары</p>
        </div>
      </section>
    );
  }

  if (!products || products.length === 0) {
    return (
      <section className="py-10 sm:py-16 px-3 sm:px-6">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-6 sm:mb-10 max-w-6xl mx-auto font-[family-name:var(--font-display)]">
          {title}
        </h2>
        <div className="max-w-6xl mx-auto text-center py-12">
          <p className="text-muted-foreground">Товары скоро появятся</p>
        </div>
      </section>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="py-10 sm:py-16 px-3 sm:px-6"
    >
      <div className="flex items-center justify-between max-w-6xl mx-auto mb-6 sm:mb-10">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground font-[family-name:var(--font-display)]">
          {title}
        </h2>
        <Link
          to="/catalog"
          className="text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          Смотреть все →
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 max-w-6xl mx-auto">
        {products.map((product, i) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <ProductCard product={product} variant="grid" />
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}

/* ─── Brands Showcase ─── */
function BrandsShowcaseSection({ props }: { props: Record<string, unknown> }) {
  const siteName = useSiteStore((s) => s.siteName);
  const rawTitle = (props.title as string | undefined) ?? '';
  const title = rawTitle
    ? rawTitle.replaceAll('MERCHWORK', siteName)
    : `Бренды на ${siteName}`;
  const { data: brands, isLoading, isError } = useQuery({
    queryKey: ['brands'],
    queryFn: () => api.get<Brand[]>('/brands'),
    retry: 2,
  });

  if (isLoading) {
    return (
      <section className="py-10 sm:py-16 px-3 sm:px-6">
        <Skeleton className="h-8 sm:h-10 w-48 sm:w-64 mb-6 sm:mb-10" />
        <div className="flex gap-3 sm:gap-4 overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 sm:h-24 w-32 sm:w-40 shrink-0 rounded-lg sm:rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="py-10 sm:py-16 px-3 sm:px-6">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-muted-foreground">Не удалось загрузить бренды</p>
        </div>
      </section>
    );
  }

  if (!brands || brands.length === 0) {
    return (
      <section className="py-10 sm:py-16 px-3 sm:px-6">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-6 sm:mb-10 max-w-6xl mx-auto font-[family-name:var(--font-display)]">
          {title}
        </h2>
        <div className="max-w-6xl mx-auto text-center py-12">
          <p className="text-muted-foreground">Бренды скоро появятся</p>
        </div>
      </section>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="py-10 sm:py-16 px-3 sm:px-6"
    >
      <div className="flex items-center justify-between max-w-6xl mx-auto mb-6 sm:mb-10">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground font-[family-name:var(--font-display)]">
          {title}
        </h2>
        <Link
          to="/brands"
          className="text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          Все бренды →
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6 max-w-6xl mx-auto">
        {brands.map((brand, i) => (
          <motion.div
            key={brand.id}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="min-h-[140px] sm:min-h-[180px]"
          >
            <Link
              to={`/brand/${brand.slug}`}
              className="flex flex-col items-center justify-center gap-2 sm:gap-3 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-border/50 bg-card hover:border-foreground/20 hover:bg-accent/50 transition-all duration-300 h-full min-h-[140px] sm:min-h-[180px] text-center"
            >
              <span className="shrink-0 flex items-center justify-center h-14 w-14 sm:h-20 sm:w-20 min-w-[3.5rem] min-h-[3.5rem] sm:min-w-20 sm:min-h-20">
                {brand.logo ? (
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="w-full h-full max-w-full max-h-full object-contain object-center [image-rendering:auto]"
                    loading={i < 4 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                ) : (
                  <span className="h-14 w-14 sm:h-20 sm:w-20 rounded-full bg-muted flex items-center justify-center text-base sm:text-xl font-bold text-primary font-[family-name:var(--font-display)]">
                    {brand.name[0]}
                  </span>
                )}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-foreground font-[family-name:var(--font-display)] line-clamp-1">
                {brand.name}
              </span>
              <span
                className={cn(
                  'text-[10px] sm:text-xs text-muted-foreground leading-relaxed',
                  'min-h-[2.5rem] sm:min-h-[2.25rem] max-h-[2.5rem] sm:max-h-[2.25rem] overflow-hidden',
                  // Плавное исчезновение текста через градиент (вместо резкого обрыва/…)
                  '[mask-image:linear-gradient(to_bottom,#000_65%,transparent_100%)]',
                  '[-webkit-mask-image:linear-gradient(to_bottom,#000_65%,transparent_100%)]'
                )}
              >
                {brand.description ?? '\u00A0'}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}

/* ─── Section Renderer ─── */
function SectionRenderer({ section }: { section: PageSection }) {
  const type = String(section?.type ?? '');
  switch (type) {
    case 'hero':
      return <HeroSection props={section.props ?? {}} />;
    case 'marquee':
      return <MarqueeSection />;
    case 'stats':
      return <StatsSection />;
    case 'featuredProducts':
      return <FeaturedProductsSection props={section.props ?? {}} />;
    case 'brandsShowcase':
      return <BrandsShowcaseSection props={section.props ?? {}} />;
    default:
      // подстраховка по id на случай если type пришёл в другом формате
      if (section?.id === 'marquee-1') return <MarqueeSection />;
      if (section?.id === 'stats-1') return <StatsSection />;
      return null;
  }
}

/* ─── Home Page ─── */
export function HomePage() {
  const { data: page } = useQuery({
    queryKey: ['pages', 'home'],
    queryFn: () => api.get<{ sections?: PageSection[] }>('/pages/home'),
    retry: 2,
    staleTime: 5 * 60 * 1000,
  });

  // Всегда рендерим все 5 блоков без ожидания API (hero, бегущая строка, товары, статистика, бренды)
  const raw = page?.sections;
  const fromApi = Array.isArray(raw) && raw.length > 0 ? (raw as PageSection[]) : [];
  const byType = new Map(fromApi.map((s) => [String(s.type), s]));
  const sections: PageSection[] = DEFAULT_HOME_SECTIONS.map((def) => byType.get(def.type) ?? def);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background"
    >
      {sections.map((section, i) => (
        <motion.div
          key={`${section.type}-${section.id}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1, duration: 0.5 }}
        >
          <SectionRenderer section={section} />
        </motion.div>
      ))}
    </motion.div>
  );
}
