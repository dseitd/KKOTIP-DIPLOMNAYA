import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Brand } from '@/types';

export function BrandsPage() {
  const { data: brands, isLoading } = useQuery({
    queryKey: ['brands'],
    queryFn: () => api.get<Brand[]>('/brands'),
  });

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-background"
      >
        <div className="max-w-6xl mx-auto px-6 py-10">
          <Skeleton className="h-10 w-48 mb-10" />
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-36 sm:h-48 rounded-xl" />
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background text-foreground"
    >
      <div className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-10 font-[family-name:var(--font-display)]">Бренды</h1>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {brands?.map((brand, i) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link to={`/brand/${brand.slug}`}>
                <Card className="h-full border-border bg-card hover:border-primary/50 transition-colors overflow-hidden">
                  <div className="aspect-[16/10] sm:aspect-video bg-muted flex items-center justify-center p-3 sm:p-6 min-h-0">
                    {brand.logo ? (
                      <img
                        src={brand.logo}
                        alt={brand.name}
                        className="max-h-14 sm:max-h-24 max-w-full w-auto h-auto object-contain object-center [image-rendering:auto]"
                        decoding="async"
                      />
                    ) : (
                      <span className="text-2xl sm:text-4xl font-bold text-foreground">
                        {brand.name[0]}
                      </span>
                    )}
                  </div>
                  <CardHeader className="p-3 sm:p-6">
                    <CardTitle className="text-sm sm:text-lg flex items-center gap-2">
                      {brand.name}
                      {brand.isVerified && (
                        <span className="text-xs text-foreground">✓</span>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 px-3 pb-3 sm:px-6 sm:pb-6">
                    <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
                      {brand.description ?? 'Мерч от бренда'}
                    </p>
                    {brand._count?.products != null && (
                      <p className="text-[11px] sm:text-xs text-muted-foreground mt-1.5 sm:mt-2">
                        {brand._count.products} товаров
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
