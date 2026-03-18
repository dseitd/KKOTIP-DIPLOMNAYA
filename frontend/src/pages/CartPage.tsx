import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice, cn } from '@/lib/utils';
import { blurPlaceholderUrl, thumbUrl } from '@/lib/images';
import { ProgressiveImage } from '@/components/media/ProgressiveImage';
import { Trash2, Minus, Plus, MapPin, Tag, X } from 'lucide-react';
import type { UserAddress } from '@/types';
import { MobileBackBar } from '@/components/layout/MobileBackBar';

export function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { items, isLoading, fetchCart, updateItem, removeItem } =
    useCartStore();
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [selectedItemIds, setSelectedItemIds] = useState<Set<string>>(new Set());
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState<{ code: string; discountAmount: number } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => api.get<UserAddress[]>('/addresses'),
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (isAuthenticated) fetchCart();
  }, [isAuthenticated, fetchCart]);

  // Выбор товаров для оформления: по умолчанию — все.
  useEffect(() => {
    if (items.length === 0) {
      setSelectedItemIds(new Set());
      return;
    }
    setSelectedItemIds((prev) => {
      const next = new Set<string>();
      const ids = new Set(items.map((i) => i.id));
      for (const id of prev) if (ids.has(id)) next.add(id);
      if (next.size === 0) for (const it of items) next.add(it.id);
      return next;
    });
  }, [items]);

  const selectedItems = items.filter((i) => selectedItemIds.has(i.id));
  const selectedTotal = selectedItems.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  );
  const allSelected = items.length > 0 && selectedItemIds.size === items.length;
  const anySelected = selectedItemIds.size > 0;

  const discountedTotal = promoApplied
    ? Math.max(0, selectedTotal - promoApplied.discountAmount)
    : selectedTotal;

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    const brandId = selectedItems[0]?.product?.brand?.id ?? selectedItems[0]?.product?.brandId;
    if (!brandId) return;
    setPromoLoading(true);
    setPromoError(null);
    try {
      const res = await api.post<{ valid: boolean; discountAmount?: number; message?: string }>(
        '/discounts/validate',
        { code: promoCode.trim(), brandId, total: selectedTotal }
      );
      if (res.valid && res.discountAmount != null) {
        setPromoApplied({ code: promoCode.trim().toUpperCase(), discountAmount: res.discountAmount });
      } else {
        setPromoError(res.message ?? 'Промокод недействителен');
      }
    } catch (err: unknown) {
      const e = err as { message?: string } | null;
      setPromoError(e?.message ?? 'Промокод недействителен');
    } finally {
      setPromoLoading(false);
    }
  };

  useEffect(() => {
    if (addresses.length > 0 && selectedAddressId === null) {
      setSelectedAddressId(addresses[0]!.id);
    }
  }, [addresses.length]);

  if (!isAuthenticated) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-background text-foreground flex-1 max-md:overflow-hidden flex flex-col"
      >
        <MobileBackBar fallbackTo="/" />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center w-full max-w-sm">
            <p className="text-muted-foreground mb-6">
              Войдите, чтобы увидеть корзину
            </p>
            <Button asChild className="bg-primary text-primary-foreground">
              <Link to="/login">Войти</Link>
            </Button>
          </div>
        </div>
        {/* Spacer под нижнюю навигацию, чтобы центр считался по видимой зоне */}
        <div
          className="md:hidden"
          style={{ height: 'calc(56px + max(env(safe-area-inset-bottom), 8px))' }}
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="bg-background text-foreground flex-1 max-md:overflow-hidden flex flex-col"
    >
      <MobileBackBar fallbackTo="/" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex-1 w-full max-md:flex max-md:flex-col max-md:min-h-0">
        <div className="shrink-0">
          <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-10">Корзина</h1>
        </div>

        {isLoading ? (
          <div className="space-y-4 max-md:flex-1 max-md:flex max-md:flex-col max-md:justify-center">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 rounded-xl bg-muted animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center max-md:flex-1 max-md:flex max-md:flex-col max-md:items-center max-md:justify-center py-12 sm:py-20"
          >
            <p className="text-muted-foreground text-lg mb-6">
              Корзина пуста
            </p>
            <Button asChild className="bg-primary text-primary-foreground">
              <Link to="/catalog">В каталог</Link>
            </Button>
          </motion.div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 mb-4 sm:mb-6">
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setSelectedItemIds(() => {
                      const next = new Set<string>();
                      if (checked) for (const it of items) next.add(it.id);
                      return next;
                    });
                  }}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                Выбрать всё
              </label>
              <p className="text-xs text-muted-foreground">
                Выбрано: <span className="font-semibold text-foreground">{selectedItemIds.size}</span>
              </p>
            </div>

            {/* На мобилке скроллим только список (и только если товаров больше одного) */}
            <div
              className={cn(
                'space-y-4 sm:space-y-6 md:pb-0 max-md:pb-[calc(120px+max(env(safe-area-inset-bottom),8px))]',
                // чтобы overflow-y работал внутри flex-контейнера
                'max-md:min-h-0',
                items.length > 1
                  ? 'max-md:flex-1 max-md:overflow-y-auto max-md:pr-1 scrollbar-thin'
                  : 'max-md:overflow-visible'
              )}
            >
              {items.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex gap-3 sm:gap-6 p-3 sm:p-4 rounded-xl border border-border bg-card"
                >
                  {/* Left: checkbox left of image + qty (mobile) */}
                  <div className="shrink-0 flex flex-col items-center gap-2">
                    <div className="flex items-start gap-2">
                      <label className="pt-1 flex items-center justify-center cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={selectedItemIds.has(item.id)}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setSelectedItemIds((prev) => {
                              const next = new Set(prev);
                              if (checked) next.add(item.id);
                              else next.delete(item.id);
                              return next;
                            });
                          }}
                          className="h-4 w-4 rounded border-border accent-primary"
                          aria-label="Выбрать товар для оформления"
                        />
                      </label>

                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-muted">
                      <ProgressiveImage
                        src={thumbUrl(item.product.images?.[0], { w: 180, q: 55 })}
                        placeholderSrc={blurPlaceholderUrl(item.product.images?.[0])}
                        fallbackSrc={item.product.images?.[0]}
                        alt={item.product.name}
                        className="h-full w-full"
                        imgClassName="object-cover"
                        loading="lazy"
                        fetchPriority="low"
                      />
                      </div>
                    </div>

                    {/* Qty controls under image on mobile; desktop keeps old inline controls */}
                    <div className="md:hidden flex items-center gap-2 rounded-xl border border-border bg-background/40 px-2 py-1">
                      <button
                        type="button"
                        onClick={() => updateItem(item.id, Math.max(1, item.quantity - 1))}
                        className="p-1.5 rounded-lg hover:bg-muted"
                        aria-label="Уменьшить количество"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(item.id, Math.min(item.product.stock, item.quantity + 1))
                        }
                        className="p-1.5 rounded-lg hover:bg-muted"
                        aria-label="Увеличить количество"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.product.brand?.slug}/${item.product.slug}${item.size ? `?size=${encodeURIComponent(item.size)}` : ''}`}
                      className="font-medium hover:text-primary transition-colors line-clamp-2"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {item.product.brand?.name}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      {item.size && (
                        <span className="text-xs text-muted-foreground">
                          Размер: <span className="font-medium text-foreground">{item.size}</span>
                        </span>
                      )}
                    </div>
                  </div>
                  {/* Qty controls on desktop */}
                  <div className="hidden md:flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateItem(item.id, Math.max(1, item.quantity - 1))
                      }
                      className="p-1.5 rounded hover:bg-muted"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-7 sm:w-8 text-center text-sm tabular-nums">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateItem(
                          item.id,
                          Math.min(item.product.stock, item.quantity + 1)
                        )
                      }
                      className="p-1.5 rounded hover:bg-muted"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  {/* Right: price + delete (keep inside card) */}
                  <div className="text-right shrink-0 flex flex-col items-end justify-between">
                    <p className="font-semibold text-sm sm:text-base whitespace-nowrap">
                      {formatPrice(Number(item.product.price) * item.quantity)}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedItemIds((prev) => {
                          const next = new Set(prev);
                          next.delete(item.id);
                          return next;
                        });
                        removeItem(item.id);
                      }}
                      className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                      aria-label="Удалить товар"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Desktop summary */}
            <div className="hidden md:block mt-12 pt-8 border-t border-border">
              {addresses.length > 0 && (
                <div className="mb-6">
                  <p className="text-sm font-medium mb-2 flex items-center gap-2">
                    <MapPin size={16} />
                    Куда доставить?
                  </p>
                  <p className="text-xs text-muted-foreground mb-3">
                    Выберите получателя и адрес — на следующем шаге можно будет изменить или добавить новый.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {addresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={cn(
                          'text-left px-4 py-3 rounded-xl border transition-colors',
                          selectedAddressId === addr.id
                            ? 'border-primary bg-primary/10 text-foreground'
                            : 'border-border hover:bg-muted/50'
                        )}
                      >
                        <span className="font-medium text-sm block">
                          {addr.label || addr.recipientName || `${addr.city}, ${addr.street}`}
                        </span>
                        {(addr.label && addr.recipientName) && (
                          <span className="text-xs text-muted-foreground">{addr.recipientName}</span>
                        )}
                        <span className="text-xs text-muted-foreground block mt-0.5">
                          {addr.city}, {addr.street}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-sm text-muted-foreground mb-4">
                Доставка до вашего города: <span className="font-medium text-foreground">5–10 рабочих дней</span> после оплаты заказа.
              </p>

              {/* Promo code */}
              {!promoApplied ? (
                <div className="mb-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Промокод"
                      value={promoCode}
                      onChange={(e) => { setPromoCode(e.target.value); setPromoError(null); }}
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyPromo()}
                      className="flex-1 text-sm h-9"
                    />
                    <Button size="sm" variant="outline" onClick={handleApplyPromo} disabled={promoLoading || !promoCode.trim()}>
                      <Tag size={14} className="mr-1" />
                      {promoLoading ? '...' : 'Применить'}
                    </Button>
                  </div>
                  {promoError && <p className="text-xs text-destructive mt-1">{promoError}</p>}
                </div>
              ) : (
                <div className="mb-4 flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2">
                  <div className="text-sm">
                    <span className="font-medium text-emerald-500">{promoApplied.code}</span>
                    <span className="text-muted-foreground ml-2">−{formatPrice(promoApplied.discountAmount)}</span>
                  </div>
                  <button type="button" onClick={() => setPromoApplied(null)} className="text-muted-foreground hover:text-foreground">
                    <X size={14} />
                  </button>
                </div>
              )}

              <div className="space-y-1 mb-6">
                {promoApplied && (
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Подытог</span>
                    <span>{formatPrice(selectedTotal)}</span>
                  </div>
                )}
                {promoApplied && (
                  <div className="flex justify-between text-sm text-emerald-500">
                    <span>Скидка</span>
                    <span>−{formatPrice(promoApplied.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold">Итого</span>
                  <span className="text-2xl font-bold text-primary">
                    {formatPrice(discountedTotal)}
                  </span>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
                disabled={!anySelected}
                onClick={() =>
                  navigate('/checkout', {
                    state: {
                      ...(selectedAddressId ? { addressId: selectedAddressId } : null),
                      selectedItemIds: Array.from(selectedItemIds),
                      ...(promoApplied ? { promoCode: promoApplied.code, discountAmount: promoApplied.discountAmount } : null),
                    },
                  })
                }
              >
                Оформить заказ
              </Button>
            </div>

            {/* Mobile/tablet: fixed bottom bar (replaces BottomNav when cart has items) */}
            <div
              className="md:hidden fixed left-0 right-0 z-40 border-t border-border bg-background/95 backdrop-blur-2xl px-4 py-3"
              style={{
                bottom: 0,
                paddingBottom: 'max(env(safe-area-inset-bottom), 8px)',
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Итого</p>
                  <p className="text-lg font-bold text-foreground truncate">{formatPrice(discountedTotal)}</p>
                </div>
                <Button
                  size="lg"
                  className="h-11 px-5 bg-primary text-primary-foreground hover:bg-primary/90 font-bold shrink-0"
                  disabled={!anySelected}
                  onClick={() =>
                    navigate('/checkout', {
                      state: {
                        ...(selectedAddressId ? { addressId: selectedAddressId } : null),
                        selectedItemIds: Array.from(selectedItemIds),
                        ...(promoApplied ? { promoCode: promoApplied.code, discountAmount: promoApplied.discountAmount } : null),
                      },
                    })
                  }
                >
                  Оформить
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}
