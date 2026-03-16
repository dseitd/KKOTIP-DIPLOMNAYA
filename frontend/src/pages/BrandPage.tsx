import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import type { Brand, Product } from '@/types';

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
    brand: { slug: brand.slug, name: brand.name },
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
