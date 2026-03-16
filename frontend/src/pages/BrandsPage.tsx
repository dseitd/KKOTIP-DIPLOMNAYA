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
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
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
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {brands?.map((brand, i) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link to={`/brand/${brand.slug}`}>
                <Card className="h-full border-border bg-card hover:border-primary/50 transition-colors overflow-hidden">
                  <div className="aspect-video bg-muted flex items-center justify-center p-6">
                    {brand.logo ? (
                      <img
                        src={brand.logo}
                        alt={brand.name}
                        className="max-h-24 max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-4xl font-bold text-foreground">
                        {brand.name[0]}
                      </span>
                    )}
                  </div>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {brand.name}
                      {brand.isVerified && (
                        <span className="text-xs text-foreground">✓</span>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {brand.description ?? 'Мерч от бренда'}
                    </p>
                    {brand._count?.products != null && (
                      <p className="text-xs text-muted-foreground mt-2">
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
