import { useState, useRef, useEffect, useCallback, useLayoutEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice, cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import type { Product } from '@/types';
import { getDefaultProductActionBarState, useProductActionBar } from '@/contexts/product-action-bar.context';
import { ReviewsList } from '@/components/reviews/ReviewsList';
import { ReviewForm } from '@/components/reviews/ReviewForm';
import { StarRating } from '@/components/reviews/StarRating';
import { useWishlistStore } from '@/stores/wishlist.store';
import { Heart, Share2 } from 'lucide-react';
import { SizeChart } from '@/components/product/SizeChart';

function DiscountPercent({ price, compare }: { price: number; compare: number }) {
  const pct = Math.round(((compare - price) / compare) * 100);
  return (
    <span className="text-xs font-bold text-red-400 bg-red-500/15 px-2 py-0.5 rounded-md">
      −{pct}%
    </span>
  );
}


export function ProductPage() {
  const navigate = useNavigate();
  const { brandSlug, slug } = useParams<{ brandSlug: string; slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const showHint = searchParams.get('showHint') === 'true';
  const [selectedImage, setSelectedImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxScale, setLightboxScale] = useState(1);
  const [lightboxPos, setLightboxPos] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [hintVisible, setHintVisible] = useState(false);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const { items: cartItems, fetchCart, addItem } = useCartStore();
  const { ids: wishlistIds, toggle: toggleWishlist } = useWishlistStore();
  const galleryRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<HTMLDivElement>(null);
  const lightboxContainerRef = useRef<HTMLDivElement>(null);
  const mainMediaButtonRef = useRef<HTMLButtonElement>(null);
  const [thumbsMaxH, setThumbsMaxH] = useState<number | null>(null);
  const [lightboxPanning, setLightboxPanning] = useState(false);
  const lightboxPanStart = useRef<{ x: number; y: number; posX: number; posY: number } | null>(null);
  const lightboxTouchStart = useRef<{ distance: number; centerX: number; centerY: number; scale: number; posX: number; posY: number } | null>(null);
  const lightboxSingleTouch = useRef<{ x: number; y: number; posX: number; posY: number } | null>(null);
  const { setState: setProductActionBar } = useProductActionBar();

  const LIGHTBOX_MIN_SCALE = 0.5;
  const LIGHTBOX_MAX_SCALE = 5;
  const handleLightboxMouseMove = useCallback((e: MouseEvent) => {
    if (!lightboxPanStart.current) return;
    setLightboxPos({
      x: lightboxPanStart.current.posX + (e.clientX - lightboxPanStart.current.x),
      y: lightboxPanStart.current.posY + (e.clientY - lightboxPanStart.current.y),
    });
  }, []);
  const handleLightboxMouseUp = useCallback(() => {
    lightboxPanStart.current = null;
    setLightboxPanning(false);
  }, []);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', brandSlug, slug],
    queryFn: () => api.get<Product>(`/products/${brandSlug}/${slug}`),
    enabled: !!brandSlug && !!slug,
  });

  const isWishlisted = product ? wishlistIds.has(product.id) : false;

  const mediaCount =
    (product?.images?.length ? product.images.length : product ? 1 : 0) + (product?.videos?.length ?? 0);

  const goPrevMedia = useCallback(() => {
    setSelectedImage((i) => (i > 0 ? i - 1 : Math.max(0, mediaCount - 1)));
  }, [mediaCount]);

  const goNextMedia = useCallback(() => {
    setSelectedImage((i) => (i < mediaCount - 1 ? i + 1 : 0));
  }, [mediaCount]);

  const cartItemForProduct = product
    ? cartItems.find(
        (i) =>
          i.productId === product.id &&
          (product.sizes?.length ? (size ?? product.sizes[0]) === (i.size ?? '') : true)
      )
    : undefined;
  const inCart = !!cartItemForProduct;
  const cartQty = cartItemForProduct?.quantity ?? 0;

  const { data: related } = useQuery({
    queryKey: ['products', 'related', product?.brandId],
    queryFn: () =>
      api.get<{ items: Product[] }>(`/products?brandId=${product!.brandId}&limit=6`),
    enabled: !!product?.brandId,
  });

  useEffect(() => {
    if (isAuthenticated) fetchCart();
  }, [isAuthenticated, fetchCart]);

  // Синхронизация размера из URL (не должна менять позицию скролла)
  useEffect(() => {
    const sizeParam = searchParams.get('size');
    if (sizeParam && product?.sizes?.includes(sizeParam)) {
      setSize(sizeParam);
      return;
    }
    // Если в URL нет валидного размера — НЕ сбрасываем размер здесь,
    // потому что размер может быть выбран локально (и записывается в URL асинхронно).
  }, [searchParams, product?.id, product?.sizes]);

  // Инициализация при смене товара (можно скроллить вверх только при реальной смене страницы товара)
  useEffect(() => {
    setSelectedImage(0);

    const sizeParam = searchParams.get('size');
    if (sizeParam && product?.sizes?.includes(sizeParam)) {
      setSize(sizeParam);
    } else if (product?.sizes?.length && cartItems.length > 0) {
      // Переход из корзины: подставляем размер из корзины, если в URL нет
      const inCartItem = cartItems.find((i) => i.productId === product.id);
      if (inCartItem?.size && product.sizes.includes(inCartItem.size)) {
        setSize(inCartItem.size);
        setSearchParams((prev) => {
          const p = new URLSearchParams(prev);
          p.set('size', inCartItem.size!);
          return p;
        }, { replace: true });
      } else {
        setSize(null);
      }
    } else {
      setSize(null);
    }

    setQuantity(1);
  }, [brandSlug, slug, product?.id, cartItems, setSearchParams]);

  // Подгоняем высоту колонки превью под высоту основного изображения
  useLayoutEffect(() => {
    const el = mainMediaButtonRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.height > 0) setThumbsMaxH(Math.round(rect.height));
    };
    update();

    const ro = new ResizeObserver(() => update());
    ro.observe(el);
    return () => ro.disconnect();
  }, [product?.id]);

  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    if (lightboxOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onEscape);
      setLightboxScale(1);
      setLightboxPos({ x: 0, y: 0 });
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onEscape);
    };
  }, [lightboxOpen]);

  // Keyboard navigation (ArrowLeft/ArrowRight) for gallery + lightbox
  useEffect(() => {
    if (mediaCount <= 1) return;

    const onKeyDown = (e: KeyboardEvent) => {
      // Don't hijack arrows while typing
      const el = document.activeElement as HTMLElement | null;
      const tag = el?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || el?.isContentEditable) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrevMedia();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNextMedia();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mediaCount, goPrevMedia, goNextMedia]);

  useEffect(() => {
    if (lightboxOpen) {
      setLightboxScale(1);
      setLightboxPos({ x: 0, y: 0 });
    }
  }, [lightboxOpen, selectedImage]);

  useEffect(() => {
    if (!lightboxOpen) return;
    window.addEventListener('mousemove', handleLightboxMouseMove);
    window.addEventListener('mouseup', handleLightboxMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleLightboxMouseMove);
      window.removeEventListener('mouseup', handleLightboxMouseUp);
    };
  }, [lightboxOpen, handleLightboxMouseMove, handleLightboxMouseUp]);

  useEffect(() => {
    if (!lightboxOpen || !lightboxContainerRef.current) return;
    const el = lightboxContainerRef.current;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.15 : 0.15;
      setLightboxScale((s) => Math.min(LIGHTBOX_MAX_SCALE, Math.max(LIGHTBOX_MIN_SCALE, s + delta)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [lightboxOpen]);

  // Показываем подсказку при переходе с каталога
  useEffect(() => {
    if (showHint && product) {
      setHintVisible(true);
      
      // Скроллим к панели выбора
      setTimeout(() => {
        if (sizeRef.current) {
          sizeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 300);

      // Убираем подсказку через 5 секунд
      const timer = setTimeout(() => {
        setHintVisible(false);
        setSearchParams({}, { replace: true });
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [showHint, product, setSearchParams]);

  const handleAddToCart = useCallback(async () => {
    if (!product) return;
    const s = product.sizes?.length ? (size ?? product.sizes[0]) : undefined;
    const existingQty = cartItemForProduct?.quantity ?? 0;
    const newQty = Math.min(product.stock, existingQty + quantity);
    try {
      await addItem(product.id, newQty, s, undefined);
    } catch (err: unknown) {
      const status = err && typeof err === 'object' && 'status' in err ? (err as { status: number }).status : 0;
      const msg = err && typeof err === 'object' && 'message' in err ? String((err as { message: string }).message) : '';
      if (status === 401) {
        toast.error('Войдите в аккаунт, чтобы добавить товар в корзину');
      } else {
        toast.error(msg || 'Не удалось добавить в корзину');
      }
    }
  }, [product, size, quantity, addItem, cartItemForProduct]);

  const canAdd =
    product &&
    product.stock >= 1 &&
    (product.sizes?.length ? !!size : true);

  // Прокидываем action для нижней панели на мобилке/планшете (страница товара)
  useEffect(() => {
    setProductActionBar({
      enabled: true,
      inCart,
      canAdd: !!canAdd,
      onAddToCart: canAdd ? handleAddToCart : null,
    });
    return () => setProductActionBar(getDefaultProductActionBarState());
  }, [setProductActionBar, inCart, canAdd, handleAddToCart]);

  const handleLightboxMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setLightboxPanning(true);
    lightboxPanStart.current = { x: e.clientX, y: e.clientY, posX: lightboxPos.x, posY: lightboxPos.y };
  };
  const getTouchDistance = (t1: React.Touch, t2: React.Touch) =>
    Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
  const getTouchCenter = (t1: React.Touch, t2: React.Touch) => ({
    x: (t1.clientX + t2.clientX) / 2,
    y: (t1.clientY + t2.clientY) / 2,
  });
  const handleLightboxTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const d = getTouchDistance(e.touches[0]!, e.touches[1]!);
      const c = getTouchCenter(e.touches[0]!, e.touches[1]!);
      lightboxTouchStart.current = { distance: d, centerX: c.x, centerY: c.y, scale: lightboxScale, posX: lightboxPos.x, posY: lightboxPos.y };
      lightboxSingleTouch.current = null;
    } else if (e.touches.length === 1) {
      lightboxSingleTouch.current = { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY, posX: lightboxPos.x, posY: lightboxPos.y };
      lightboxTouchStart.current = null;
    }
  };
  const handleLightboxTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && lightboxTouchStart.current) {
      e.preventDefault();
      const d = getTouchDistance(e.touches[0]!, e.touches[1]!);
      const c = getTouchCenter(e.touches[0]!, e.touches[1]!);
      const start = lightboxTouchStart.current;
      const scaleFactor = d / start.distance;
      const newScale = Math.min(LIGHTBOX_MAX_SCALE, Math.max(LIGHTBOX_MIN_SCALE, start.scale * scaleFactor));
      const newPosX = start.posX + (c.x - start.centerX);
      const newPosY = start.posY + (c.y - start.centerY);
      setLightboxScale(newScale);
      setLightboxPos({ x: newPosX, y: newPosY });
      lightboxTouchStart.current = { distance: d, centerX: c.x, centerY: c.y, scale: newScale, posX: newPosX, posY: newPosY };
    } else if (e.touches.length === 1 && lightboxSingleTouch.current) {
      const start = lightboxSingleTouch.current;
      setLightboxPos({
        x: start.posX + (e.touches[0]!.clientX - start.x),
        y: start.posY + (e.touches[0]!.clientY - start.y),
      });
    }
  };
  const handleLightboxTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) lightboxTouchStart.current = null;
    if (e.touches.length < 1) lightboxSingleTouch.current = null;
  };

  if (isLoading || !product) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-background"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
          <div className="flex gap-2 mb-6">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="grid md:grid-cols-[minmax(0,400px)_minmax(320px,420px)] gap-8 md:gap-10 items-start">
            <Skeleton className="aspect-[3/4] max-w-[280px] sm:max-w-[340px] md:max-w-[400px] rounded-xl mx-auto md:mx-0 w-full" />
            <div className="space-y-6">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  const images = product.images?.length ? product.images : ['/placeholder-product.webp'];
  const videos = product.videos ?? [];
  const allMedia = [...images, ...videos];
  const sizes = product.sizes ?? [];
  // mto:* tags are no longer used for shipping/stock logic (sizeStocks drives it)
  const relatedProducts = related?.items?.filter((p) => p.id !== product.id).slice(0, 4) ?? [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen bg-background text-foreground"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-28 sm:pb-10">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4 sm:mb-8 overflow-x-auto">
          <Link to="/" className="hover:text-foreground transition-colors shrink-0">Главная</Link>
          <span>/</span>
          <Link to="/catalog" className="hover:text-foreground transition-colors shrink-0">Каталог</Link>
          <span>/</span>
          <Link
            to={`/brand/${product.brand?.slug}`}
            className="hover:text-foreground transition-colors shrink-0"
          >
            {product.brand?.name}
          </Link>
          <span>/</span>
          <span className="text-muted-foreground truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(280px,360px)_1fr] md:grid-rows-[auto_auto] xl:grid-cols-[1fr_1fr] xl:grid-rows-[auto_auto] gap-x-6 gap-y-6 md:gap-x-8 md:gap-y-4 xl:gap-x-10 xl:gap-y-3 items-start">
          {/* Gallery — везде одинаково: слева вертикальные превью, справа основное фото; на мобильной блок по центру */}
          <div ref={galleryRef} className="flex flex-row gap-2 sm:gap-3 items-start justify-center md:justify-start w-full md:col-start-1 md:row-start-1 md:row-span-2">
            {/* Вертикальные превью — одна и та же полоска на всех экранах */}
            {allMedia.length > 1 && (
              <div className="relative shrink-0">
                <div
                  className="flex flex-col gap-2 overflow-y-auto overflow-x-visible scrollbar-thin pl-2 pr-2 md:pr-3 py-1 pb-8 -ml-2 overscroll-contain touch-pan-y"
                  style={{ maxHeight: thumbsMaxH ? `${thumbsMaxH}px` : undefined }}
                >
                  {allMedia.map((media, i) => {
                    const isVideo = i >= images.length;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelectedImage(i)}
                        className={cn(
                          'shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 relative bg-muted',
                          selectedImage === i
                            ? 'border-primary opacity-100 ring-2 ring-primary/30'
                            : 'border-transparent opacity-60 hover:opacity-90 hover:border-border'
                        )}
                      >
                        {isVideo ? (
                          <>
                            <video src={media} className="absolute inset-0 w-full h-full object-cover" muted />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none">
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-white drop-shadow">
                                <path d="M8 5v14l11-7z"/>
                              </svg>
                            </div>
                          </>
                        ) : (
                          <img src={media} alt="" className="absolute inset-0 w-full h-full object-cover" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Нижний градиентный blur — чтобы контент не "резался" */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b from-transparent via-background/70 to-background" />
              </div>
            )}

            {/* Основное изображение — одинаковые пропорции и поведение на всех экранах */}
            <div className="flex flex-col items-center md:items-start w-full min-w-0 max-w-[280px] sm:max-w-[340px] md:max-w-[360px] lg:max-w-[400px] xl:max-w-none">
              <button
                ref={mainMediaButtonRef}
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-muted group shrink-0 cursor-zoom-in text-left"
              >
                <AnimatePresence mode="wait">
                  {selectedImage < images.length ? (
                    <motion.img
                      key={selectedImage}
                      src={allMedia[selectedImage]}
                      alt={product.name}
                      initial={{ opacity: 0, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.25 }}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <motion.video
                      key={selectedImage}
                      src={allMedia[selectedImage]}
                      initial={{ opacity: 0, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.25 }}
                      className="w-full h-full object-contain"
                      autoPlay
                      loop
                      muted
                      playsInline
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                </AnimatePresence>

                {/* Image counter */}
                {allMedia.length > 1 && (
                  <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 bg-background/60 backdrop-blur-sm text-foreground text-xs px-2.5 py-1 rounded-full">
                    {selectedImage + 1}/{allMedia.length}
                  </div>
                )}

                {/* Desktop arrow navigation */}
                {allMedia.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); goPrevMedia(); }}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/40 backdrop-blur-sm text-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background/60 hidden sm:flex"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); goNextMedia(); }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/40 backdrop-blur-sm text-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background/60 hidden sm:flex"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                    </button>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Product info — справа сверху на md+ */}
          <div ref={infoRef} className="md:col-start-2 md:row-start-1 space-y-0 min-w-0">
            {/* Brand */}
            <Link
              to={`/brand/${product.brand?.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 uppercase tracking-widest transition-colors"
            >
              {product.brand?.logo && (
                <img src={product.brand.logo} alt="" className="w-4 h-4 rounded-full object-cover" />
              )}
              {product.brand?.name}
            </Link>

            {/* Name */}
            <h1 className="text-2xl sm:text-3xl font-bold mt-2 leading-tight font-[family-name:var(--font-display)]">{product.name}</h1>

            {/* Rating */}
            {product.averageRating != null && product.reviewCount != null && product.reviewCount > 0 && (
              <div className="flex items-center gap-2 mt-1.5">
                <StarRating value={Math.round(product.averageRating)} size="sm" />
                <span className="text-xs text-muted-foreground">
                  {product.averageRating.toFixed(1)} ({product.reviewCount})
                </span>
              </div>
            )}

            {/* Category / Tags */}
            {product.category && (
              <p className="text-xs text-muted-foreground mt-1.5 uppercase tracking-wide">
                {product.category}
              </p>
            )}

            {/* Share + Wishlist row */}
            <div className="flex items-center gap-3 mt-3">
              <button
                type="button"
                onClick={() => {
                  const url = window.location.href;
                  if (navigator.share) {
                    navigator.share({ title: product.name, url });
                  } else {
                    navigator.clipboard.writeText(url);
                    toast.success('Ссылка скопирована');
                  }
                }}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <Share2 size={13} />
                Поделиться
              </button>
              <span className="text-muted-foreground/40 text-xs">·</span>
              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated) { navigate('/login'); return; }
                  if (product) toggleWishlist(product.id);
                }}
                className={cn(
                  'flex items-center gap-1.5 text-xs transition-colors',
                  isWishlisted ? 'text-red-500' : 'text-muted-foreground hover:text-red-500'
                )}
              >
                <Heart size={13} className={cn(isWishlisted && 'fill-red-500')} />
                {isWishlisted ? 'В избранном' : 'В избранное'}
              </button>
            </div>

            {/* Цена — ниже категории */}
            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-3xl sm:text-4xl font-black tracking-tight font-[family-name:var(--font-display)]">
                {formatPrice(product.price)}
              </span>
              {product.comparePrice && product.comparePrice > product.price && (
                <>
                  <span className="text-base text-muted-foreground line-through">
                    {formatPrice(product.comparePrice)}
                  </span>
                  <DiscountPercent price={product.price} compare={product.comparePrice} />
                </>
              )}
            </div>

            {/* Stock urgency */}
            {product.stock > 0 && product.stock <= 5 && (
              <p className="mt-2 text-sm font-semibold text-amber-500">
                ⚡ Последние {product.stock} {product.stock === 1 ? 'штука' : 'штуки'} — успейте купить!
              </p>
            )}
            {product.stock > 5 && (
              <p className="mt-2 text-xs text-emerald-500 font-medium">● В наличии</p>
            )}

            {/* Description + brand story under price on large desktop */}
            {(product.description || product.brandDescription) && (
              <div className="hidden xl:block mt-4 space-y-4">
                {product.description && (
                  <div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                )}
                {product.brandDescription && (
                  <div>
                    <p className="text-sm font-semibold tracking-tight">От бренда</p>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                      {product.brandDescription}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Размер */}
            {sizes.length > 0 && (
              <div ref={sizeRef} className="mt-4 relative">
                <AnimatePresence>
                  {hintVisible && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute -top-12 left-0 right-0 bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium text-center shadow-lg z-10"
                    >
                      👇 Выберите размер
                    </motion.div>
                  )}
                </AnimatePresence>
                {hintVisible && (
                  <motion.div
                    className="absolute -inset-2 rounded-xl pointer-events-none z-0"
                    style={{ border: '2px solid #3b82f6' }}
                    animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.02, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-medium">Размер</span>
                  <button
                    type="button"
                    onClick={() => setSizeChartOpen(true)}
                    className="text-xs text-muted-foreground hover:text-primary underline underline-offset-2"
                  >
                    Таблица размеров
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => {
                    const sizeStocks = (product.sizeStocks ?? {}) as Record<string, number>;
                    const qty = Number(sizeStocks[s] ?? 0);
                    const isSelected = size === s;
                    const dotColor = qty > 0 ? 'bg-emerald-400' : 'bg-orange-400';
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          const newSize = size === s ? null : s;
                          setSize(newSize);
                          setSearchParams((prev) => {
                            const p = new URLSearchParams(prev);
                            if (newSize) p.set('size', newSize);
                            else p.delete('size');
                            return p;
                          }, { replace: true });
                        }}
                        className={cn(
                          'relative h-10 w-10 xl:h-11 xl:w-11 rounded-full border text-sm xl:text-base font-semibold transition-colors',
                          'flex items-center justify-center select-none',
                          isSelected
                            ? 'bg-foreground text-background border-foreground'
                            : 'bg-background/5 text-foreground/90 border-border/40 hover:border-border/70'
                        )}
                        aria-label={`Размер ${s}${qty > 0 ? ', в наличии' : ', под заказ'} `}
                      >
                        {/* status dot */}
                        <span
                          className={cn(
                            'absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full',
                            dotColor
                          )}
                          aria-hidden="true"
                        />
                        {s}
                      </button>
                    );
                  })}
                </div>

                {/* Shipping status bar (desktop: directly under sizes) */}
                <div className="hidden md:block">
                  <div className="mt-3 xl:mt-2 w-full rounded-xl border px-4 py-3 text-sm flex items-center gap-3 border-white/10 bg-white/5 text-foreground/80">
                    {(() => {
                      const sizeStocks = (product.sizeStocks ?? {}) as Record<string, number>;
                      if (!size) {
                        return (
                          <>
                            <span
                              className={cn('h-2.5 w-2.5 rounded-full', 'bg-muted-foreground/50')}
                              aria-hidden="true"
                            />
                            {'Выберите размер, чтобы увидеть срок отправки'}
                          </>
                        );
                      }

                      const selectedQty = Number(sizeStocks[size] ?? 0);
                      const inStock = selectedQty > 0;
                      return (
                        <>
                          <span
                            className={cn(
                              'h-2.5 w-2.5 rounded-full',
                              inStock ? 'bg-emerald-400' : 'bg-orange-400',
                            )}
                            aria-hidden="true"
                          />
                          {inStock
                            ? 'В наличии: отправка в течение 2 рабочих дней'
                            : 'Под заказ: изготовление и отправка до 7 рабочих дней'}
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* Add-to-cart below status on large desktop (avoid huge grid gap) */}
            <div className="hidden xl:block sticky top-16 mt-3">
              <div
                className={cn(
                  'flex items-stretch overflow-hidden border transition-all duration-200',
                  'rounded-2xl',
                  canAdd || inCart
                    ? 'bg-black/[0.18] border-white/10 hover:bg-black/[0.22]'
                    : 'bg-black/[0.12] border-white/8'
                )}
              >
                <button
                  type="button"
                  onClick={inCart ? () => navigate('/cart') : handleAddToCart}
                  disabled={!inCart && !canAdd}
                  className={cn(
                    'flex-1 h-16 xl:h-[72px] flex items-center justify-center gap-2 font-semibold text-base xl:text-lg min-w-0 px-6',
                    'transition-all active:scale-[0.99] disabled:pointer-events-none',
                    canAdd || inCart ? 'text-foreground/80' : 'text-foreground/45'
                  )}
                >
                  {inCart ? (
                    <motion.span initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex items-center gap-2">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>
                      В корзине{cartQty > 1 ? ` · ${cartQty} шт` : ''}
                    </motion.span>
                  ) : product.stock < 1 ? (
                    'Нет в наличии'
                  ) : (
                    'В корзину'
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right sidebar — умная кнопка: светло-серая; после клика — «В корзине» и − 1 + */}
          <div className="hidden md:block xl:hidden md:col-start-2 md:row-start-2 md:sticky md:top-16">
            <div
              className={cn(
                'flex items-stretch overflow-hidden border transition-all duration-200',
                // desktop "capsule" like the reference
                'rounded-2xl',
                canAdd || inCart
                  ? 'bg-black/[0.18] border-white/10 hover:bg-black/[0.22]'
                  : 'bg-black/[0.12] border-white/8'
              )}
            >
              <button
                type="button"
                onClick={inCart ? () => navigate('/cart') : handleAddToCart}
                disabled={!inCart && !canAdd}
                className={cn(
                  // big desktop pill button
                  'flex-1 h-16 flex items-center justify-center gap-2 font-semibold text-base min-w-0 px-6',
                  'transition-all active:scale-[0.99] disabled:pointer-events-none',
                  canAdd || inCart ? 'text-foreground/80' : 'text-foreground/45'
                )}
              >
                {inCart ? (
                  <motion.span initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex items-center gap-2">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>
                    В корзине{cartQty > 1 ? ` · ${cartQty} шт` : ''}
                  </motion.span>
                ) : product.stock < 1 ? (
                  'Нет в наличии'
                ) : (
                  'В корзину'
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Shipping status bar (mobile: below grid) */}
        {sizes.length > 0 && (
          <div className="md:hidden mt-6 w-full max-w-[360px]">
            <div className="mt-3 w-full rounded-xl border px-4 py-3 text-sm flex items-center gap-3 border-white/10 bg-white/5 text-foreground/80">
              {(() => {
                const sizeStocks = (product.sizeStocks ?? {}) as Record<string, number>;
                if (!size) {
                  return (
                    <>
                      <span
                        className={cn('h-2.5 w-2.5 rounded-full', 'bg-muted-foreground/50')}
                        aria-hidden="true"
                      />
                      {'Выберите размер, чтобы увидеть срок отправки'}
                    </>
                  );
                }

                const selectedQty = Number(sizeStocks[size] ?? 0);
                const inStock = selectedQty > 0;
                return (
                  <>
                    <span
                      className={cn(
                        'h-2.5 w-2.5 rounded-full',
                        inStock ? 'bg-emerald-400' : 'bg-orange-400',
                      )}
                      aria-hidden="true"
                    />
                    {inStock
                      ? 'В наличии: отправка в течение 2 рабочих дней'
                      : 'Под заказ: изготовление и отправка до 7 рабочих дней'}
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* Описание — отдельная секция под блоком товара */}
        {product.description && (
          <section className="mt-8 md:mt-10 pt-6 md:pt-8 border-t border-border xl:hidden">
            <h2 className="text-lg font-semibold mb-3">Описание</h2>
            <p className="text-muted-foreground leading-relaxed max-w-3xl">
              {product.description}
            </p>
          </section>
        )}

        {/* От бренда — под описанием */}
        {product.brandDescription && (
          <section className="mt-6 md:mt-8 xl:hidden">
            <h2 className="text-lg font-semibold mb-3">От бренда</h2>
            <div className="p-4 rounded-xl bg-muted/50 border border-border max-w-3xl">
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {product.brandDescription}
              </p>
            </div>
          </section>
        )}

        {/* Reviews */}
        <section className="mt-10 md:mt-14 pt-6 md:pt-8 border-t border-border">
          <h2 className="text-xl font-bold mb-6">Отзывы</h2>
          <div className="max-w-2xl space-y-6">
            <ReviewForm productId={product.id} />
            <ReviewsList productId={product.id} />
          </div>
        </section>

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 sm:mt-24">
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold font-[family-name:var(--font-display)]">Ещё от {product.brand?.name}</h2>
              <Link
                to={`/brand/${product.brand?.slug}`}
                className="text-sm text-primary hover:underline shrink-0"
              >
                Все товары
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Просмотр фото/видео: зум колёсиком мыши, перетаскивание, жесты тачпада и тач-экрана */}
      <AnimatePresence>
        {lightboxOpen && product && (
          <motion.div
            ref={lightboxContainerRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 overflow-hidden"
            onClick={(e) => { if (e.target === e.currentTarget) setLightboxOpen(false); }}
            style={{ touchAction: 'none' }}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              aria-label="Закрыть"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>

            {allMedia.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); goPrevMedia(); }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                  aria-label="Назад"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); goNextMedia(); }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                  aria-label="Вперёд"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                </button>
              </>
            )}

            <div
              className="flex items-center justify-center flex-1 min-w-0 min-h-0 overflow-visible select-none"
              onClick={(e) => e.stopPropagation()}
              onMouseDown={handleLightboxMouseDown}
              onTouchStart={handleLightboxTouchStart}
              onTouchMove={handleLightboxTouchMove}
              onTouchEnd={handleLightboxTouchEnd}
              style={{
                cursor: lightboxScale > 1 ? (lightboxPanning ? 'grabbing' : 'grab') : 'zoom-in',
              }}
            >
              <div
                className="flex items-center justify-center origin-center transition-transform duration-75"
                style={{
                  transform: `translate(${lightboxPos.x}px, ${lightboxPos.y}px) scale(${lightboxScale})`,
                }}
              >
                {selectedImage < images.length ? (
                  <motion.img
                    key={selectedImage}
                    src={allMedia[selectedImage]}
                    alt={product.name}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="max-w-[90vw] max-h-[90vh] w-auto h-auto object-contain pointer-events-none"
                    draggable={false}
                  />
                ) : (
                  <motion.video
                    key={selectedImage}
                    src={allMedia[selectedImage]}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="max-w-[90vw] max-h-[90vh] w-auto h-auto object-contain pointer-events-none"
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls
                  />
                )}
              </div>
            </div>

            {allMedia.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/80 text-sm pointer-events-none">
                {selectedImage + 1} / {allMedia.length}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Модальное окно: умная таблица размеров */}
      <AnimatePresence>
        {sizeChartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
            onClick={() => setSizeChartOpen(false)}
          >
            <button
              type="button"
              onClick={() => setSizeChartOpen(false)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              aria-label="Закрыть"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
            <div
              className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-background rounded-2xl p-5 sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <SizeChart category={product?.category} selectedSize={size} customData={product?.sizeChartData ?? null} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
