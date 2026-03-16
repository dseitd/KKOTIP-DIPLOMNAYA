import { useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useTheme } from '@/contexts/theme.context';
import { useHeroInView } from '@/contexts/hero-in-view.context';
import type { PageSection, Product, Brand } from '@/types';

const DEFAULT_HOME_SECTIONS: PageSection[] = [
  { id: 'hero-1', type: 'hero', props: { title: 'MERCHWORK', subtitle: 'Весь мерч в одном месте', description: 'Находи уникальный мерч от независимых брендов и музыкальных исполнителей', ctaText: 'Каталог', ctaLink: '/catalog' } },
  { id: 'featured-1', type: 'featuredProducts', props: { title: 'Горячие новинки', limit: 6 } },
  { id: 'brands-1', type: 'brandsShowcase', props: { title: 'Бренды на MERCHWORK' } },
];

function HeroSection({ props }: { props: Record<string, unknown> }) {
  const title = (props.title as string) ?? 'MERCHWORK';
  const subtitle = (props.subtitle as string) ?? 'Весь мерч в одном месте';
  const description = (props.description as string) ?? '';
  const ctaText = (props.ctaText as string) ?? 'Каталог';
  const ctaLink = (props.ctaLink as string) ?? '/catalog';
  const { theme } = useTheme();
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
      className="relative min-h-[70vh] sm:min-h-[85vh] flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Градиентный фон */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-muted to-background" />
      {/* Радиальный градиент - только для темной темы */}
      {theme === 'dark' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(229,255,27,0.15),transparent)]" />
      )}
      {/* Сетка */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />

      <div className="relative z-10 text-center px-4 sm:px-6 max-w-4xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-4xl sm:text-6xl md:text-8xl font-black tracking-tighter text-foreground uppercase"
        >
          {title}
        </motion.h1>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
          className="mt-3 sm:mt-4 inline-block"
        >
          <p 
            className={`text-sm sm:text-xl md:text-2xl font-bold tracking-widest uppercase ${
              theme === 'light' 
                ? 'px-1 py-0 bg-[#333333] text-white' 
                : 'text-[#e5ff1b]'
            }`}
          >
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
          <Button asChild size="lg" className="sm:h-14 sm:px-10 sm:text-lg bg-primary text-primary-foreground hover:bg-primary/90 font-bold">
            <Link to={ctaLink}>{ctaText}</Link>
          </Button>
        </motion.div>
      </div>
    </motion.section>
  );
}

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
        <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-6 sm:mb-10 max-w-6xl mx-auto">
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
      <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-6 sm:mb-10 max-w-6xl mx-auto">
        {title}
      </h2>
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

function BrandsShowcaseSection({ props }: { props: Record<string, unknown> }) {
  const title = (props.title as string) ?? 'Бренды на MERCHWORK';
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
        <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-6 sm:mb-10 max-w-6xl mx-auto">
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
      <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-6 sm:mb-10 max-w-6xl mx-auto">
        {title}
      </h2>
      <div className="flex gap-3 sm:gap-6 overflow-x-auto pb-4 scrollbar-thin max-w-6xl mx-auto">
        {brands.map((brand, i) => (
          <motion.div
            key={brand.id}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <Link
              to={`/brand/${brand.slug}`}
              className="flex flex-col items-center gap-2 sm:gap-3 p-3 sm:p-6 rounded-lg sm:rounded-xl border border-border bg-card hover:border-primary/50 transition-colors min-w-[120px] sm:min-w-[180px] shrink-0"
            >
              {brand.logo ? (
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="h-10 w-10 sm:h-16 sm:w-16 object-contain"
                />
              ) : (
                <div className="h-10 w-10 sm:h-16 sm:w-16 rounded-full bg-muted flex items-center justify-center text-base sm:text-xl font-bold text-primary">
                  {brand.name[0]}
                </div>
              )}
              <span className="text-xs sm:text-sm font-medium text-foreground">{brand.name}</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}

function SectionRenderer({ section }: { section: PageSection }) {
  switch (section.type) {
    case 'hero':
      return <HeroSection props={section.props ?? {}} />;
    case 'featuredProducts':
      return <FeaturedProductsSection props={section.props ?? {}} />;
    case 'brandsShowcase':
      return <BrandsShowcaseSection props={section.props ?? {}} />;
    default:
      return null;
  }
}

export function HomePage() {
  const { data: page, isLoading } = useQuery({
    queryKey: ['pages', 'home'],
    queryFn: () => api.get<{ sections?: PageSection[] }>('/pages/home'),
    retry: 2,
    staleTime: 5 * 60 * 1000, // 5 минут
  });

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-background"
      >
        <Skeleton className="h-[85vh] w-full" />
        <div className="py-16 px-6">
          <Skeleton className="h-10 w-48 mb-10 mx-auto" />
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="aspect-[4/5] rounded-xl" />
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  // Используем DEFAULT_HOME_SECTIONS если есть ошибка или нет данных
  const raw = page?.sections;
  const sections =
    Array.isArray(raw) && raw.length > 0
      ? (raw as PageSection[])
      : DEFAULT_HOME_SECTIONS;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background"
    >
      {sections.map((section, i) => (
          <motion.div
            key={section.id}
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
