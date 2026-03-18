import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Globe, Send } from 'lucide-react';
import type { Brand, Product } from '@/types';

const SOCIAL_ICONS: Record<string, React.ReactNode> = {
  instagram: (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
    </svg>
  ),
  telegram: <Send className="w-5 h-5" />,
  vk: (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
      <path d="M15.07 2H8.93C3.33 2 2 3.33 2 8.93v6.14C2 20.67 3.33 22 8.93 22h6.14C20.67 22 22 20.67 22 15.07V8.93C22 3.33 20.67 2 15.07 2zm3.08 13.45h-1.56c-.59 0-.77-.47-1.83-1.54-1-1-1.42-.74-1.74.13-.32.88-.77 1.41-1.83 1.41-2.3 0-4.27-2.56-4.27-5.56 0-1.63.77-2.44 1.9-2.44.88 0 1.57.62 1.63 1.84.04.88.11 1.68 1.08 1.68 1.1 0 1.49-1.1 1.49-2.25 0-.88.51-1.27 1.35-1.27 1.27 0 2.01 1.12 2.01 2.93 0 1.27-.51 3.02-.51 3.02h1.28c.33 0 .77.2.77.66 0 .56-.51.85-.77.85z"/>
    </svg>
  ),
  website: <Globe className="w-5 h-5" />,
};

function SocialLinks({ links }: { links?: Record<string, string> }) {
  if (!links || Object.keys(links).length === 0) return null;
  const entries = Object.entries(links).filter(([, url]) => !!url);
  if (entries.length === 0) return null;
  return (
    <div className="flex items-center gap-2 mt-3">
      {entries.map(([key, url]) => {
        const icon = SOCIAL_ICONS[key.toLowerCase()] ?? <Globe className="w-5 h-5" />;
        return (
          <a
            key={key}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition-colors"
            title={key}
          >
            {icon}
          </a>
        );
      })}
    </div>
  );
}

export function BrandPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data: brand, isLoading } = useQuery({
    queryKey: ['brand', slug],
    queryFn: () => api.get<Brand & { products?: Product[] }>(`/brands/${slug}`),
    enabled: !!slug,
  });

  if (isLoading || !brand) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-background"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <Skeleton className="h-48 sm:h-64 w-full rounded-2xl mb-10 bg-muted" />
          <div className="flex gap-6 mb-12">
            <Skeleton className="w-24 h-24 rounded-2xl bg-muted" />
            <div className="space-y-2">
              <Skeleton className="h-8 w-48 bg-muted" />
              <Skeleton className="h-4 w-72 bg-muted" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="aspect-[4/5] rounded-xl bg-muted" />
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  const rawProducts = brand.products ?? [];
  const products = rawProducts.map((p) => ({
    ...p,
    brand: { id: brand.id, slug: brand.slug, name: brand.name, isVerified: brand.isVerified },
  }));
  const hasCover = !!brand.coverImage;
  const hasLogo = !!brand.logo;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen bg-background text-foreground"
    >
      {/* Hero: обложка или градиент + логотип и название */}
      <header className="relative overflow-hidden">
        <div
          className="relative h-48 sm:h-64 md:h-80 flex items-end"
          style={
            hasCover
              ? {
                  background: `url(${brand.coverImage}) center/cover no-repeat`,
                }
              : undefined
          }
        >
          {!hasCover && (
            <div className="absolute inset-0 bg-gradient-to-br from-muted via-background to-muted" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent" />
          <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-6 sm:pb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 sm:gap-6">
              {hasLogo && (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border-2 border-border bg-background/50 flex-shrink-0 shadow-xl">
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="w-full h-full object-contain"
                  />
                </div>
              )}
              <div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                  {brand.name}
                </h1>
                {products.length > 0 && (
                  <p className="text-sm sm:text-base text-muted-foreground mt-1">
                    {products.length} товаров
                  </p>
                )}
                <SocialLinks links={brand.socialLinks} />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {brand.description && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-10 sm:mb-14"
          >
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-2xl">
              {brand.description}
            </p>
          </motion.section>
        )}

        <section>
          <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">Товары</h2>
            <Button asChild variant="outline" size="sm">
              <Link to="/catalog">Весь каталог</Link>
            </Button>
          </div>

          {products.length === 0 ? (
            <p className="text-muted-foreground py-12 text-center">Пока нет товаров в этом бренде</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
              {products.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
}
