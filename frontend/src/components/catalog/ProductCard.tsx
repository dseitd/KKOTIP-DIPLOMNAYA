import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { ShoppingBag, MapPin, Zap, Star, Heart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn, formatPrice } from '@/lib/utils';
import { blurPlaceholderUrl, thumbUrl } from '@/lib/images';
import { ProgressiveImage } from '@/components/media/ProgressiveImage';
import { useWishlistStore } from '@/stores/wishlist.store';
import { useAuthStore } from '@/stores/auth.store';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  variant?: 'grid' | 'list';
}

const CATEGORY_LABELS: Record<string, string> = {
  hoodies: 'Худи',
  tshirts: 'Футболки',
  pants: 'Штаны',
  outerwear: 'Верхняя одежда',
  accessories: 'Аксессуары',
};

export function ProductCard({ product, variant = 'grid' }: ProductCardProps) {
  const brandSlug = product.brand?.slug ?? 'unknown';
  const navigate = useNavigate();
  const hasSecondImage = product.images.length > 1;
  const categoryLabel = product.category ? (CATEGORY_LABELS[product.category] ?? product.category) : undefined;
  const { ids: wishlistIds, toggle: toggleWishlist } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();
  const isWishlisted = wishlistIds.has(product.id);

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    toggleWishlist(product.id);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/product/${brandSlug}/${product.slug}?showHint=true`);
  };

  // ── Grid variant ──────────────────────────────────────────────────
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
          {/* Image container с swap на hover */}
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl sm:rounded-2xl bg-muted">
            {/* Primary image */}
            <ProgressiveImage
              src={thumbUrl(product.images[0], { w: 420, q: 60 })}
              placeholderSrc={blurPlaceholderUrl(product.images[0])}
              fallbackSrc={product.images[0] ?? undefined}
              alt={product.name}
              className={cn(
                'absolute inset-0',
                hasSecondImage ? 'group-hover:opacity-0' : 'group-hover:scale-105',
                'transition-all duration-500 ease-in-out'
              )}
              imgClassName="transition-all duration-500 ease-in-out"
              loading="lazy"
              fetchPriority="low"
            />
            {/* Secondary image (swap on hover) */}
            {hasSecondImage && (
              <ProgressiveImage
                src={thumbUrl(product.images[1], { w: 420, q: 60 })}
                placeholderSrc={blurPlaceholderUrl(product.images[1])}
                fallbackSrc={product.images[1] ?? undefined}
                alt={`${product.name} — вид 2`}
                className="absolute inset-0 opacity-0 scale-[1.03] transition-all duration-500 ease-in-out group-hover:opacity-100 group-hover:scale-100"
                imgClassName="transition-all duration-500 ease-in-out"
                loading="lazy"
                fetchPriority="low"
              />
            )}

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Badges */}
            <div className="absolute top-2 left-2 flex flex-col gap-1">
              {product.isLimited && (
                <span className="inline-flex items-center gap-0.5 rounded-md bg-black/80 text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 backdrop-blur-sm">
                  <Zap size={8} className="fill-white" />
                  LTD
                </span>
              )}
            </div>

            {/* Wishlist + stock */}
            <div className="absolute top-2 right-2 flex flex-col items-end gap-1">
              {product.stock > 0 && product.stock <= 5 && (
                <Badge variant="destructive" className="text-[9px] sm:text-[10px] px-1.5 py-0.5">
                  {product.stock} шт
                </Badge>
              )}
              <button
                type="button"
                onClick={handleWishlistToggle}
                className={cn(
                  'w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all duration-200',
                  'bg-background/60 backdrop-blur-sm',
                  isWishlisted
                    ? 'opacity-100 text-red-500'
                    : 'opacity-0 group-hover:opacity-100 text-foreground/70 hover:text-red-500',
                )}
                aria-label={isWishlisted ? 'Убрать из избранного' : 'В избранное'}
              >
                <Heart
                  size={14}
                  className={cn('sm:hidden', isWishlisted && 'fill-red-500')}
                />
                <Heart
                  size={16}
                  className={cn('hidden sm:block', isWishlisted && 'fill-red-500')}
                />
              </button>
            </div>

            {/* Quick-add button */}
            <motion.button
              initial={{ opacity: 0, y: 8 }}
              whileHover={{ scale: 1.08 }}
              className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg"
              onClick={handleAddToCart}
            >
              <ShoppingBag size={13} className="sm:hidden" />
              <ShoppingBag size={17} className="hidden sm:block" />
            </motion.button>
          </div>

          {/* Info */}
          <div className="mt-2 sm:mt-3 space-y-0.5 sm:space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider truncate font-[family-name:var(--font-display)]">
                {product.brand?.name}
              </p>
              {/* Color swatch dot */}
              {product.color && (
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/10 dark:border-white/10 shrink-0"
                  style={{ backgroundColor: product.color }}
                  title={product.colorName ?? product.color}
                />
              )}
            </div>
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
            {product.averageRating != null && product.reviewCount != null && product.reviewCount > 0 && (
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span className="text-[10px] text-muted-foreground">
                  {product.averageRating.toFixed(1)} ({product.reviewCount})
                </span>
              </div>
            )}
          </div>
        </Link>
      </motion.div>
    );
  }

  // ── List variant ──────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-card border border-border rounded-2xl overflow-hidden hover:border-foreground/20 hover:shadow-md transition-all duration-300"
    >
      <div className="flex gap-4 p-4">
        {/* Image с swap на hover */}
        <Link to={`/product/${brandSlug}/${product.slug}`} className="shrink-0">
          <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-xl overflow-hidden bg-muted">
            <ProgressiveImage
              src={thumbUrl(product.images[0], { w: 320, q: 60 })}
              placeholderSrc={blurPlaceholderUrl(product.images[0])}
              fallbackSrc={product.images[0] ?? undefined}
              alt={product.name}
              className={cn(
                'absolute inset-0',
                hasSecondImage ? 'group-hover:opacity-0' : 'group-hover:scale-105',
                'transition-all duration-500 ease-in-out'
              )}
              imgClassName="transition-all duration-500 ease-in-out"
              loading="lazy"
              fetchPriority="low"
            />
            {hasSecondImage && (
              <ProgressiveImage
                src={thumbUrl(product.images[1], { w: 320, q: 60 })}
                placeholderSrc={blurPlaceholderUrl(product.images[1])}
                fallbackSrc={product.images[1] ?? undefined}
                alt={`${product.name} — вид 2`}
                className="absolute inset-0 opacity-0 scale-[1.03] transition-all duration-500 ease-in-out group-hover:opacity-100 group-hover:scale-100"
                imgClassName="transition-all duration-500 ease-in-out"
                loading="lazy"
                fetchPriority="low"
              />
            )}
            {product.isLimited && (
              <div className="absolute top-1.5 left-1.5">
                <span className="inline-flex items-center gap-0.5 rounded bg-black/80 text-white text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 backdrop-blur-sm">
                  LTD
                </span>
              </div>
            )}
          </div>
        </Link>

        {/* Info */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <Link to={`/product/${brandSlug}/${product.slug}`}>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1 font-[family-name:var(--font-display)]">
                {product.brand?.name}
              </p>
              <h3 className="text-sm md:text-base font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors mb-2">
                {product.name}
              </h3>
            </Link>

            {/* Meta pills */}
            <div className="flex flex-col gap-2 text-xs text-muted-foreground mb-2">
              <div className="flex flex-wrap items-center gap-2">
                {product.category && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted border border-border text-[11px]">
                    {categoryLabel}
                  </span>
                )}
                {product.sizes?.length > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted border border-border text-[11px]">
                    {product.sizes.slice(0, 4).join(' · ')}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-muted border border-border text-[11px]">
                  <MapPin size={10} className="shrink-0" />
                  {(product.brand as { city?: string } | undefined)?.city ?? 'Москва'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Price + CTA */}
        <div className="shrink-0 flex flex-col items-end justify-between min-w-[140px] md:min-w-[180px]">
          <div className="text-right">
            <div className="text-xl md:text-2xl font-bold text-foreground mb-0.5">
              {formatPrice(Number(product.price))}
            </div>
            {product.comparePrice && Number(product.comparePrice) > Number(product.price) && (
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
                  className="w-full font-medium"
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
