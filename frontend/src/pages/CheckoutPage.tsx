import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice, cn } from '@/lib/utils';
import { GeolocationFill } from '@/components/address/GeolocationFill';
import type { CartItem, UserAddress, DeliveryMethod } from '@/types';

const schema = z.object({
  recipientName: z.string().optional(),
  street: z.string().min(1, 'Обязательное поле'),
  city: z.string().min(1, 'Обязательное поле'),
  state: z.string().min(1, 'Обязательное поле'),
  zip: z.string().min(1, 'Обязательное поле'),
  country: z.string().min(1, 'Обязательное поле'),
  contactEmail: z.string().email('Некорректный email'),
  contactPhone: z.string().optional(),
  paymentProvider: z.enum(['STRIPE', 'YOOKASSA']),
});

type FormData = z.infer<typeof schema>;

export function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuthStore();
  const { items } = useCartStore();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('CDEK');
  const [selectedAddressId, setSelectedAddressId] = useState<string | 'new'>('new');
  const [saveAddressAfterOrder, setSaveAddressAfterOrder] = useState(true);
  const [form, setForm] = useState<FormData>({
    recipientName: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'Россия',
    contactEmail: '',
    contactPhone: '',
    paymentProvider: 'YOOKASSA',
  });

  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => api.get<UserAddress[]>('/addresses'),
    enabled: isAuthenticated,
  });

  const state = (location.state as { addressId?: string; selectedItemIds?: string[]; promoCode?: string; discountAmount?: number } | null) ?? null;
  const stateAddressId = state?.addressId;
  const stateSelectedItemIds = state?.selectedItemIds;
  const statePromoCode = state?.promoCode;
  const stateDiscountAmount = state?.discountAmount ?? 0;

  const selectedCartItems =
    Array.isArray(stateSelectedItemIds) && stateSelectedItemIds.length > 0
      ? items.filter((i) => stateSelectedItemIds.includes(i.id))
      : items;

  const selectedTotal = selectedCartItems.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  );
  const discountedTotal = Math.max(0, selectedTotal - stateDiscountAmount);

  useEffect(() => {
    if (user?.email) setForm((f) => ({ ...f, contactEmail: user.email }));
  }, [user?.email]);

  useEffect(() => {
    if (addresses.length === 0) return;
    if (stateAddressId && addresses.some((a) => a.id === stateAddressId)) {
      setSelectedAddressId(stateAddressId);
    } else if (selectedAddressId === 'new') {
      setSelectedAddressId(addresses[0]!.id);
    }
  }, [addresses.length, stateAddressId]);

  const selectedAddress = selectedAddressId !== 'new' ? addresses.find((a) => a.id === selectedAddressId) : null;
  useEffect(() => {
    if (selectedAddress) {
      setForm((f) => ({
        ...f,
        contactPhone: selectedAddress.contactPhone ?? f.contactPhone,
      }));
    }
  }, [selectedAddress?.id]);

  const useNewAddress = selectedAddressId === 'new' || !selectedAddress;

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  if (selectedCartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  const orderItems = selectedCartItems.map((item: CartItem) => ({
    productId: item.productId,
    quantity: item.quantity,
    size: item.size,
    color: item.color,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (useNewAddress) {
      const result = schema.safeParse(form);
      if (!result.success) {
        setError(result.error.errors[0]?.message ?? 'Заполните все поля');
        return;
      }
    }

    setLoading(true);
    try {
      const payload: {
        items: typeof orderItems;
        addressId?: string;
        shippingAddress?: {
          recipientName?: string;
          street: string;
          city: string;
          state: string;
          zip: string;
          country: string;
        };
        contactEmail: string;
        contactPhone?: string;
        paymentProvider: string;
        deliveryMethod: DeliveryMethod;
        discountCode?: string;
        discountBrandId?: string;
      } = {
        items: orderItems,
        contactEmail: form.contactEmail,
        contactPhone: form.contactPhone || undefined,
        paymentProvider: form.paymentProvider,
        deliveryMethod,
        ...(statePromoCode && {
          discountCode: statePromoCode,
          discountBrandId: selectedCartItems[0]?.product?.brand?.id ?? selectedCartItems[0]?.product?.brandId,
        }),
      };

      if (useNewAddress) {
        payload.shippingAddress = {
          recipientName: form.recipientName || undefined,
          street: form.street,
          city: form.city,
          state: form.state,
          zip: form.zip,
          country: form.country,
        };
      } else {
        payload.addressId = selectedAddressId;
      }

      const order = await api.post<{ id: string }>('/orders', payload);

      const paymentRes = await (form.paymentProvider === 'STRIPE'
        ? api.post<{ url: string }>('/payments/stripe/session', {
            orderId: order.id,
            amount: discountedTotal,
          })
        : api.post<{ confirmation_url: string }>(
            '/payments/yookassa/payment',
            { orderId: order.id, amount: discountedTotal }
          ));

      const url =
        form.paymentProvider === 'STRIPE'
          ? (paymentRes as { url: string }).url
          : (paymentRes as { confirmation_url: string }).confirmation_url;

      if (url) {
        if (saveAddressAfterOrder && useNewAddress) {
          try {
            await api.post('/addresses', {
              label: form.recipientName ? `Получатель: ${form.recipientName}` : 'Адрес доставки',
              recipientName: form.recipientName || undefined,
              contactPhone: form.contactPhone || undefined,
              street: form.street,
              city: form.city,
              state: form.state,
              zip: form.zip,
              country: form.country,
            });
          } catch {
            // ignore
          }
        }
        window.location.href = url;
        return;
      }

      if (saveAddressAfterOrder && useNewAddress) {
        try {
          await api.post('/addresses', {
            label: form.recipientName ? `Получатель: ${form.recipientName}` : 'Адрес доставки',
            recipientName: form.recipientName || undefined,
            contactPhone: form.contactPhone || undefined,
            street: form.street,
            city: form.city,
            state: form.state,
            zip: form.zip,
            country: form.country,
          });
          queryClient.invalidateQueries({ queryKey: ['addresses'] });
        } catch {
          // ignore
        }
      }

      await useCartStore.getState().clearCart();
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      navigate(`/orders/${order.id}`);
    } catch (err: unknown) {
      setError(
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Ошибка оформления заказа'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background text-foreground"
    >
      <div className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-10">Оформление заказа</h1>

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4">Способ доставки</h2>
              <p className="text-sm text-muted-foreground mb-3">
                Малые бренды обычно отправляют заказы через СДЭК или Почту России.
              </p>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === 'CDEK'}
                    onChange={() => setDeliveryMethod('CDEK')}
                  />
                  СДЭК
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === 'RUSSIAN_POST'}
                    onChange={() => setDeliveryMethod('RUSSIAN_POST')}
                  />
                  Почта России
                </label>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-4">Адрес доставки</h2>
              <p className="text-sm text-muted-foreground mb-3">
                Можно выбрать сохранённый адрес или указать новый (например, для подарка другому человеку).
              </p>

              {addresses.length > 0 && (
                <div className="space-y-2 mb-4">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={cn(
                        'flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors',
                        selectedAddressId === addr.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:bg-muted/30'
                      )}
                    >
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-1"
                      />
                      <div className="min-w-0">
                        {addr.label && (
                          <p className="font-medium text-sm">{addr.label}</p>
                        )}
                        {addr.recipientName && (
                          <p className="text-sm text-muted-foreground">
                            Получатель: {addr.recipientName}
                          </p>
                        )}
                        {addr.contactPhone && (
                          <p className="text-sm text-muted-foreground">{addr.contactPhone}</p>
                        )}
                        <p className="text-sm">
                          {addr.city}, {addr.street}, {addr.zip}
                        </p>
                      </div>
                    </label>
                  ))}
                  <label
                    className={cn(
                      'flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors',
                      selectedAddressId === 'new'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-muted/30'
                    )}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddressId === 'new'}
                      onChange={() => setSelectedAddressId('new')}
                    />
                    <span className="font-medium">Добавить новый адрес</span>
                  </label>
                </div>
              )}

              {useNewAddress && (
                <div className="space-y-4">
                  <GeolocationFill
                    onFill={(addr) =>
                      setForm((f) => ({
                        ...f,
                        city: addr.city,
                        state: addr.state,
                        zip: addr.zip,
                        country: addr.country,
                        street: addr.street ?? f.street,
                      }))
                    }
                    className="mb-2"
                  />
                  <Input
                    placeholder="Получатель (ФИО) — для подарка можно указать другого человека"
                    value={form.recipientName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, recipientName: e.target.value }))
                    }
                    className="bg-muted border-border"
                  />
                  <Input
                    placeholder="Улица, дом"
                    value={form.street}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, street: e.target.value }))
                    }
                    className="bg-muted border-border"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      placeholder="Город"
                      value={form.city}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, city: e.target.value }))
                      }
                      className="bg-muted border-border"
                    />
                    <Input
                      placeholder="Регион"
                      value={form.state}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, state: e.target.value }))
                      }
                      className="bg-muted border-border"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      placeholder="Индекс"
                      value={form.zip}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, zip: e.target.value }))
                      }
                      className="bg-muted border-border"
                    />
                    <Input
                      placeholder="Страна"
                      value={form.country}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, country: e.target.value }))
                      }
                      className="bg-muted border-border"
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground mt-3">
                    <input
                      type="checkbox"
                      checked={saveAddressAfterOrder}
                      onChange={(e) => setSaveAddressAfterOrder(e.target.checked)}
                      className="h-4 w-4 rounded border border-border bg-background text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    Сохранить этот адрес и контакты для следующих заказов
                  </label>
                </div>
              )}

            </div>

            <div>
              <h2 className="text-xl font-semibold mb-4">Контакты</h2>
              <div className="space-y-4">
                <Input
                  type="email"
                  placeholder="Email"
                  value={form.contactEmail}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, contactEmail: e.target.value }))
                  }
                  className="bg-muted border-border"
                />
                <Input
                  type="tel"
                  placeholder="Телефон"
                  value={form.contactPhone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, contactPhone: e.target.value }))
                  }
                  className="bg-muted border-border"
                />
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-4">Способ оплаты</h2>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    checked={form.paymentProvider === 'YOOKASSA'}
                    onChange={() =>
                      setForm((f) => ({ ...f, paymentProvider: 'YOOKASSA' }))
                    }
                  />
                  YooKassa
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    checked={form.paymentProvider === 'STRIPE'}
                    onChange={() =>
                      setForm((f) => ({ ...f, paymentProvider: 'STRIPE' }))
                    }
                  />
                  Stripe
                </label>
              </div>
            </div>
            {error && (
              <p className="text-destructive text-sm">{error}</p>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-xl border border-border bg-card p-6">
              <h2 className="text-xl font-semibold mb-4">Ваш заказ</h2>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {selectedCartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 text-sm"
                  >
                    <img
                      src={item.product.images?.[0] ?? '/placeholder-product.webp'}
                      alt=""
                      className="w-12 h-12 rounded object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.product.name}</p>
                      <p className="text-muted-foreground">
                        {item.size && <span className="mr-1">р.{item.size} ·</span>}
                        {item.quantity} × {formatPrice(Number(item.product.price))}
                      </p>
                    </div>
                    <p className="font-semibold shrink-0">
                      {formatPrice(Number(item.product.price) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-border space-y-2">
                {statePromoCode && stateDiscountAmount > 0 && (
                  <>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Подытог</span>
                      <span>{formatPrice(selectedTotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-emerald-500">
                      <span>Промокод {statePromoCode}</span>
                      <span>−{formatPrice(stateDiscountAmount)}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between font-bold text-lg">
                  <span>Итого</span>
                  <span className="text-primary">{formatPrice(discountedTotal)}</span>
                </div>
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full mt-6 bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
                disabled={loading}
              >
                {loading ? 'Оформление...' : 'Оформить заказ'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
