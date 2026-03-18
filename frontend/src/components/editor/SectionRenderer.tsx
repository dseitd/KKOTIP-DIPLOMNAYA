import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/catalog/ProductCard';
import { useSiteStore } from '@/stores/site.store';
import type { PageSection, Product, Brand } from '@/types';

interface SectionRendererProps {
  section: PageSection;
}

export function SectionRenderer({ section }: SectionRendererProps) {
  switch (section.type) {
    case 'hero':
      return <HeroSection props={section.props} />;
    case 'featuredProducts':
      return <FeaturedProductsSection props={section.props} />;
    case 'textBlock':
      return <TextBlockSection props={section.props} />;
    case 'banner':
      return <BannerSection props={section.props} />;
    case 'brandsShowcase':
      return <BrandsShowcaseSection props={section.props} />;
    case 'imageGallery':
      return <ImageGallerySection props={section.props} />;
    case 'spacer':
      return <div style={{ height: (section.props.height as number) ?? 80 }} />;
    default:
      return (
        <div className="p-8 text-center text-muted-foreground border border-dashed border-border rounded-xl">
          Неизвестная секция: {section.type}
        </div>
      );
  }
}

function HeroSection({ props }: { props: Record<string, unknown> }) {
  const siteName = useSiteStore((s) => s.siteName);
  const rawTitle = (props.title as string | undefined) ?? '';
  // Если в секции оставлен дефолтный плейсхолдер MERCHWORK — подменяем на текущее имя платформы
  const title = rawTitle && rawTitle !== 'MERCHWORK' ? rawTitle : siteName;
  return (
    <section className="relative overflow-hidden py-24 md:py-36">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-purple-500/10" />
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-purple-500/5 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl px-4 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-5xl md:text-8xl font-black tracking-tighter"
        >
          {title}
        </motion.h1>

        {!!props.subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-4 text-xl md:text-2xl font-medium text-primary"
          >
            {String(props.subtitle)}
          </motion.p>
        )}

        {!!props.description && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto"
          >
            {String(props.description)}
          </motion.p>
        )}

        {!!props.ctaText && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8"
          >
            <Button size="xl" asChild>
              <Link to={String(props.ctaLink ?? '/catalog')}>
                {String(props.ctaText)}
              </Link>
            </Button>
          </motion.div>
        )}
      </div>
    </section>
  );
}

function FeaturedProductsSection({ props }: { props: Record<string, unknown> }) {
  const { data: products } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => api.get<Product[]>('/products/featured'),
  });

  const limit = (props.limit as number) ?? 6;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-3xl font-bold tracking-tight mb-8"
      >
        {(props.title as string) ?? 'Популярное'}
      </motion.h2>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
        {(products ?? []).slice(0, limit).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

function TextBlockSection({ props }: { props: Record<string, unknown> }) {
  const alignment = (props.alignment as string) ?? 'center';
  const alignClass = alignment === 'left' ? 'text-left' : alignment === 'right' ? 'text-right' : 'text-center';

  return (
    <section className={`mx-auto max-w-3xl px-4 py-16 ${alignClass}`}>
      {!!props.title && (
        <h2 className="text-3xl font-bold tracking-tight mb-4">
          {String(props.title)}
        </h2>
      )}
      {!!props.text && (
        <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
          {String(props.text)}
        </p>
      )}
    </section>
  );
}

function BannerSection({ props }: { props: Record<string, unknown> }) {
  const bgColor = (props.bgColor as string) ?? '#FFFFFF';
  const textColor = (props.textColor as string) ?? '#000000';

  return (
    <section
      className="mx-4 my-8 rounded-2xl p-8 md:p-12 lg:mx-8"
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-3xl md:text-4xl font-black tracking-tight">
          {String(props.title ?? 'Баннер')}
        </h2>
        {!!props.text && (
          <p className="mt-3 text-lg opacity-80">{String(props.text)}</p>
        )}
        {!!props.buttonText && (
          <div className="mt-6">
            <Button
              size="lg"
              variant="outline"
              className="border-current text-current hover:bg-white/10"
              asChild
            >
              <Link to={String(props.buttonLink ?? '/catalog')}>
                {String(props.buttonText)}
              </Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

function BrandsShowcaseSection({ props }: { props: Record<string, unknown> }) {
  const { data: brands } = useQuery({
    queryKey: ['brands-showcase'],
    queryFn: () => api.get<Brand[]>('/brands'),
  });

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
      <h2 className="text-3xl font-bold tracking-tight mb-8">
        {(props.title as string) ?? 'Бренды'}
      </h2>
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
        {(brands ?? []).map((brand) => (
          <Link
            key={brand.id}
            to={`/brand/${brand.slug}`}
            className="flex-shrink-0 w-48 rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition-all"
          >
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center text-lg font-bold text-primary mb-3">
              {brand.name.charAt(0)}
            </div>
            <h3 className="font-semibold text-sm">{brand.name}</h3>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {brand.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function ImageGallerySection({ props }: { props: Record<string, unknown> }) {
  const images = (props.images as string[]) ?? [];
  const columns = (props.columns as number) ?? 3;

  if (images.length === 0) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight mb-8">
          {(props.title as string) ?? 'Галерея'}
        </h2>
        <div className="text-center text-muted-foreground py-12 border border-dashed border-border rounded-xl">
          Добавьте изображения в настройках секции
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
      <h2 className="text-3xl font-bold tracking-tight mb-8">
        {(props.title as string) ?? 'Галерея'}
      </h2>
      <div
        className="grid gap-4"
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
      >
        {images.map((img, i) => (
          <div key={i} className="aspect-square rounded-xl overflow-hidden bg-muted">
            <img src={img} alt="" className="h-full w-full object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}
