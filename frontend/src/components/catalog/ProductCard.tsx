import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { ShoppingBag, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  variant?: 'grid' | 'list';
}

export function ProductCard({ product, variant = 'grid' }: ProductCardProps) {
  const brandSlug = product.brand?.slug ?? 'unknown';
  const navigate = useNavigate();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Переходим на страницу товара с параметром для показа подсказки
    navigate(`/product/${brandSlug}/${product.slug}?showHint=true`);
  };

  // Grid variant - вертикальная карточка для мобильных
  if (variant === 'grid') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4 }}
        transition={{ duration: 0.3 }}
        className="group relative"
      >
        <Link to={`/product/${brandSlug}/${product.slug}`}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl sm:rounded-2xl bg-muted">
            <img
              src={product.images[0] ?? '/placeholder-product.webp'}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {product.stock <= 5 && product.stock > 0 && (
              <Badge variant="destructive" className="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 text-[10px] sm:text-xs px-1.5 sm:px-2.5">
                {product.stock} шт
              </Badge>
            )}

            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              whileHover={{ scale: 1.1 }}
              className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-lg"
              onClick={handleAddToCart}
            >
              <ShoppingBag size={14} className="sm:hidden" />
              <ShoppingBag size={18} className="hidden sm:block" />
            </motion.button>
          </div>

          <div className="mt-2 sm:mt-3 space-y-0.5 sm:space-y-1">
            <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider truncate font-[family-name:var(--font-display)]">
              {product.brand?.name}
            </p>
            <h3 className="text-xs sm:text-sm font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-xs sm:text-sm font-bold text-foreground">
                {formatPrice(Number(product.price))}
              </span>
              {product.comparePrice && (
                <span className="text-[10px] sm:text-xs text-muted-foreground line-through">
                  {formatPrice(Number(product.comparePrice))}
                </span>
              )}
            </div>
          </div>
        </Link>
      </motion.div>
    );
  }

  // List variant - горизонтальная карточка для планшетов и десктопа
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 transition-all duration-300"
    >
      <div className="flex gap-4 p-4">
        {/* Изображение товара */}
        <Link to={`/product/${brandSlug}/${product.slug}`} className="shrink-0">
          <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-lg overflow-hidden bg-muted">
            <img
              src={product.images[0] ?? '/placeholder-product.webp'}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>
        </Link>

        {/* Информация о товаре */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <Link to={`/product/${brandSlug}/${product.slug}`}>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                {product.brand?.name}
              </p>
              <h3 className="text-sm md:text-base font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors mb-2">
                {product.name}
              </h3>
            </Link>

            {/* Капсулы: первая строка — тип и размеры, вторая — город и цвет */}
            <div className="flex flex-col gap-2 text-xs text-muted-foreground mb-2">
              <div className="flex flex-wrap items-center gap-2">
                {product.category && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted border border-border">
                    <span>Тип:</span>
                    <span>{product.category}</span>
                  </div>
                )}
                {product.sizes?.length > 0 && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted border border-border">
                    <span>Размеры:</span>
                    <span>{product.sizes.slice(0, 3).join(', ')}</span>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted border border-border">
                  <MapPin size={12} className="shrink-0" />
                  <span>{(product.brand as { city?: string } | undefined)?.city ?? 'Москва'}</span>
                </div>
                {product.color && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted border border-border">
                    <span>Цвет:</span>
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-border shrink-0"
                      style={{ backgroundColor: product.color }}
                      title={product.colorName ?? product.color}
                    />
                    <span>{product.colorName ?? product.color}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Цена и кнопка */}
        <div className="shrink-0 flex flex-col items-end justify-between min-w-[140px] md:min-w-[180px]">
          <div className="text-right">
            <div className="flex items-baseline gap-2 justify-end mb-1">
              <span className="text-xl md:text-2xl font-bold text-foreground">
                {formatPrice(Number(product.price))}
              </span>
            </div>
            {product.comparePrice && product.comparePrice > product.price && (
              <div className="flex items-center gap-2 justify-end">
                <span className="text-xs text-muted-foreground line-through">
                  {formatPrice(Number(product.comparePrice))}
                </span>
                <span className="text-xs font-bold text-red-400 bg-red-500/15 px-1.5 py-0.5 rounded">
                  -{Math.round(((Number(product.comparePrice) - Number(product.price)) / Number(product.comparePrice)) * 100)}%
                </span>
              </div>
            )}
          </div>

          <div className="w-full space-y-2">
            {product.stock > 0 ? (
              <>
                <Button
                  size="sm"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-medium"
                  onClick={handleAddToCart}
                >
                  <ShoppingBag size={14} />
                  В корзину
                </Button>
                {product.stock <= 5 && (
                  <p className="text-xs text-red-400 text-center">
                    Осталось {product.stock} шт
                  </p>
                )}
              </>
            ) : (
              <Button size="sm" className="w-full" disabled>
                Нет в наличии
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
