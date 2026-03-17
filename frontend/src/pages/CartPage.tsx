import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice, cn } from '@/lib/utils';
import { Trash2, Minus, Plus, MapPin } from 'lucide-react';
import type { UserAddress } from '@/types';
import { MobileBackBar } from '@/components/layout/MobileBackBar';

export function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { items, total, isLoading, fetchCart, updateItem, removeItem } =
    useCartStore();
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => api.get<UserAddress[]>('/addresses'),
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (isAuthenticated) fetchCart();
  }, [isAuthenticated, fetchCart]);

  useEffect(() => {
    if (addresses.length > 0 && selectedAddressId === null) {
      setSelectedAddressId(addresses[0].id);
    }
  }, [addresses.length]);

  if (!isAuthenticated) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-background text-foreground h-full max-md:overflow-hidden flex flex-col"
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
      className="bg-background text-foreground h-full max-md:overflow-hidden flex flex-col"
    >
      <MobileBackBar fallbackTo="/" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex-1 w-full max-md:flex max-md:flex-col">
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
            {/* На мобилке скроллим только список, а не всю страницу */}
            <div className="space-y-4 sm:space-y-6 pb-24 md:pb-0 max-md:flex-1 max-md:overflow-y-auto max-md:pr-1 scrollbar-thin">
              {items.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex gap-4 sm:gap-6 p-3 sm:p-4 rounded-xl border border-border bg-card"
                >
                  <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-lg overflow-hidden bg-muted">
                    <img
                      src={item.product.images?.[0] ?? '/placeholder-product.webp'}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.product.brand?.slug}/${item.product.slug}${item.size ? `?size=${encodeURIComponent(item.size)}` : ''}`}
                      className="font-medium hover:text-primary transition-colors"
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
                      {(item.product.color || item.product.colorName || item.color) && (
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          Цвет:
                          {(item.product.color || item.color) && (
                            <span
                              className="inline-block w-4 h-4 rounded-full border border-border shrink-0"
                              style={{
                                backgroundColor: item.product.color || item.color || '#ccc',
                              }}
                              title={item.product.colorName || item.color || undefined}
                            />
                          )}
                          <span className="font-medium text-foreground">
                            {item.product.colorName || item.color || '—'}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      onClick={() =>
                        updateItem(item.id, Math.max(1, item.quantity - 1))
                      }
                      className="p-1.5 rounded hover:bg-muted"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-7 sm:w-8 text-center text-sm">{item.quantity}</span>
                    <button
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
                  <div className="text-right shrink-0">
                    <p className="font-semibold">
                      {formatPrice(Number(item.product.price) * item.quantity)}
                    </p>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="mt-2 p-1 text-muted-foreground hover:text-destructive transition-colors"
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
              <div className="flex justify-between items-center mb-6">
                <span className="text-xl font-bold">Итого</span>
                <span className="text-2xl font-bold text-primary">
                  {formatPrice(total)}
                </span>
              </div>
              <Button
                size="lg"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
                onClick={() =>
                  navigate('/checkout', {
                    state: selectedAddressId ? { addressId: selectedAddressId } : undefined,
                  })
                }
              >
                Оформить заказ
              </Button>
            </div>

            {/* Mobile/tablet: fixed bottom bar (above BottomNav) */}
            <div
              className="md:hidden fixed left-0 right-0 z-40 border-t border-border bg-background/95 backdrop-blur-2xl px-4 py-3"
              style={{ bottom: 'calc(56px + max(env(safe-area-inset-bottom), 8px))' }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Итого</p>
                  <p className="text-lg font-bold text-foreground truncate">{formatPrice(total)}</p>
                </div>
                <Button
                  size="lg"
                  className="h-11 px-5 bg-primary text-primary-foreground hover:bg-primary/90 font-bold shrink-0"
                  onClick={() =>
                    navigate('/checkout', {
                      state: selectedAddressId ? { addressId: selectedAddressId } : undefined,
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
