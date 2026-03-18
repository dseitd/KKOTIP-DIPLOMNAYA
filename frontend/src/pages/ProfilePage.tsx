import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice } from '@/lib/utils';
import { GeolocationFill } from '@/components/address/GeolocationFill';
import type { Order, UserAddress, WishlistItem } from '@/types';
import { MapPin, Plus, Pencil, Trash2, Heart, ArrowRight } from 'lucide-react';

const ORDER_STEPS: { status: string; label: string }[] = [
  { status: 'PENDING', label: 'Оформлен' },
  { status: 'PAID', label: 'Оплачен' },
  { status: 'PROCESSING', label: 'В работе' },
  { status: 'SHIPPED', label: 'Отправлен' },
  { status: 'DELIVERED', label: 'Доставлен' },
];

function OrderTimeline({ status }: { status: string }) {
  if (status === 'CANCELLED' || status === 'REFUNDED') {
    return (
      <p className="text-xs font-medium text-red-500">
        {status === 'CANCELLED' ? 'Отменён' : 'Возврат'}
      </p>
    );
  }
  const currentIdx = ORDER_STEPS.findIndex((s) => s.status === status);
  return (
    <div className="flex items-center gap-1 overflow-x-auto">
      {ORDER_STEPS.map((step, i) => {
        const done = i <= currentIdx;
        const active = i === currentIdx;
        return (
          <div key={step.status} className="flex items-center gap-1 shrink-0">
            <div className="flex flex-col items-center">
              <div
                className={`w-2 h-2 rounded-full ${
                  done ? (active ? 'bg-primary ring-2 ring-primary/30' : 'bg-primary/60') : 'bg-muted-foreground/30'
                }`}
              />
              <span className={`text-[9px] mt-0.5 whitespace-nowrap ${active ? 'text-primary font-semibold' : done ? 'text-foreground/60' : 'text-muted-foreground/40'}`}>
                {step.label}
              </span>
            </div>
            {i < ORDER_STEPS.length - 1 && (
              <div className={`h-px w-5 mb-3 ${i < currentIdx ? 'bg-primary/60' : 'bg-muted-foreground/20'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

const emptyAddress = {
  recipientName: '',
  contactPhone: '',
  street: '',
  city: '',
  state: '',
  zip: '',
  country: 'Россия',
};

export function ProfilePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [saving, setSaving] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressDeleting, setAddressDeleting] = useState<string | null>(null);

  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => api.get<UserAddress[]>('/addresses'),
    enabled: isAuthenticated,
  });

  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => api.get<Order[]>('/orders'),
    enabled: isAuthenticated,
  });

  const { data: wishlistItems, isLoading: wishlistLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => api.get<WishlistItem[]>('/wishlist'),
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await api.patch('/users/me', { name });
      useAuthStore.getState().fetchProfile();
      setEditMode(false);
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddressSaving(true);
    try {
      if (editingAddressId) {
        await api.patch(`/addresses/${editingAddressId}`, addressForm);
        setEditingAddressId(null);
      } else {
        await api.post('/addresses', addressForm);
        setShowAddressForm(false);
      }
      setAddressForm(emptyAddress);
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    } catch {
      // ignore
    } finally {
      setAddressSaving(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    setAddressDeleting(id);
    try {
      await api.delete(`/addresses/${id}`);
      if (editingAddressId === id) {
        setEditingAddressId(null);
        setAddressForm(emptyAddress);
      }
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    } catch {
      // ignore
    } finally {
      setAddressDeleting(null);
    }
  };

  const startEditAddress = (addr: UserAddress) => {
    setEditingAddressId(addr.id);
    setAddressForm({
      recipientName: addr.recipientName ?? '',
      contactPhone: addr.contactPhone ?? '',
      street: addr.street,
      city: addr.city,
      state: addr.state,
      zip: addr.zip,
      country: addr.country,
    });
    setShowAddressForm(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background text-foreground"
    >
      <div className="max-w-2xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-10">Профиль</h1>

        <Card className="border-border bg-card mb-10">
          <CardHeader>
            <CardTitle>Личные данные</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {editMode ? (
              <>
                <div>
                  <label className="text-sm font-medium mb-2 block">Имя</label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-muted border-border"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Email</label>
                  <Input
                    value={user?.email ?? ''}
                    disabled
                    className="bg-muted border-border opacity-60"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="bg-primary text-primary-foreground"
                  >
                    {saving ? 'Сохранение...' : 'Сохранить'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditMode(false);
                      setName(user?.name ?? '');
                    }}
                  >
                    Отмена
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="text-sm text-muted-foreground">Имя</p>
                  <p className="font-medium">{user?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{user?.email}</p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setEditMode(true)}
                >
                  Редактировать
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-border bg-card mb-10">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <MapPin size={20} />
              Мои адреса доставки
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShowAddressForm((v) => !v);
                setEditingAddressId(null);
                setAddressForm(emptyAddress);
              }}
            >
              <Plus size={16} />
              {showAddressForm ? 'Отмена' : 'Добавить адрес'}
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Сохранённые адреса можно выбрать при оформлении заказа. Удобно для доставки себе, на работу или в подарок другому человеку.
            </p>
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="flex flex-wrap items-start justify-between gap-2 p-4 rounded-xl border border-border bg-muted/20"
              >
                <div>
                  {addr.recipientName && (
                    <p className="text-sm text-muted-foreground">Получатель: {addr.recipientName}</p>
                  )}
                  {addr.contactPhone && (
                    <p className="text-sm text-muted-foreground">{addr.contactPhone}</p>
                  )}
                  <p className="text-sm">{addr.city}, {addr.street}, {addr.zip}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => startEditAddress(addr)}
                  >
                    <Pencil size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDeleteAddress(addr.id)}
                    disabled={addressDeleting === addr.id}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))}
            {(showAddressForm || editingAddressId) && (
              <form onSubmit={handleSaveAddress} className="space-y-4 p-4 rounded-xl border border-border bg-muted/20">
                <GeolocationFill
                  onFill={(addr) =>
                    setAddressForm((f) => ({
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
                  placeholder="Получатель (ФИО) — для подарка"
                  value={addressForm.recipientName}
                  onChange={(e) => setAddressForm((f) => ({ ...f, recipientName: e.target.value }))}
                  className="bg-background border-border"
                />
                <Input
                  type="tel"
                  placeholder="Телефон получателя"
                  value={addressForm.contactPhone}
                  onChange={(e) => setAddressForm((f) => ({ ...f, contactPhone: e.target.value }))}
                  className="bg-background border-border"
                />
                <Input
                  placeholder="Улица, дом"
                  value={addressForm.street}
                  onChange={(e) => setAddressForm((f) => ({ ...f, street: e.target.value }))}
                  className="bg-background border-border"
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Город"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm((f) => ({ ...f, city: e.target.value }))}
                    className="bg-background border-border"
                    required
                  />
                  <Input
                    placeholder="Регион"
                    value={addressForm.state}
                    onChange={(e) => setAddressForm((f) => ({ ...f, state: e.target.value }))}
                    className="bg-background border-border"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Индекс"
                    value={addressForm.zip}
                    onChange={(e) => setAddressForm((f) => ({ ...f, zip: e.target.value }))}
                    className="bg-background border-border"
                    required
                  />
                  <Input
                    placeholder="Страна"
                    value={addressForm.country}
                    onChange={(e) => setAddressForm((f) => ({ ...f, country: e.target.value }))}
                    className="bg-background border-border"
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" disabled={addressSaving} className="bg-primary text-primary-foreground">
                    {addressSaving ? 'Сохранение...' : editingAddressId ? 'Сохранить' : 'Добавить'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setEditingAddressId(null);
                      setShowAddressForm(false);
                      setAddressForm(emptyAddress);
                    }}
                  >
                    Отмена
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        <h2 className="text-xl font-bold mb-6">История заказов</h2>
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        ) : orders?.length ? (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card
                  className="border-border bg-card cursor-pointer hover:border-primary/50 transition-colors"
                  onClick={() => navigate(`/orders/${order.id}`)}
                >
                  <CardContent className="py-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-medium">Заказ #{order.id.slice(0, 8)}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                      <p className="font-bold text-primary">
                        {formatPrice(order.total)}
                      </p>
                    </div>
                    <OrderTimeline status={order.status} />
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">Заказов пока нет</p>
        )}

        {/* Wishlist */}
        <Card className="border-border bg-card mt-10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart size={18} className="text-red-500" />
              Избранное
            </CardTitle>
          </CardHeader>
          <CardContent>
            {wishlistLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-16 rounded-xl" />
                ))}
              </div>
            ) : wishlistItems?.length ? (
              <div className="space-y-3">
                {wishlistItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted/50 transition-colors">
                    <Link
                      to={`/product/${item.product.brand?.slug}/${item.product.slug}`}
                      className="flex items-center gap-3 flex-1 min-w-0"
                    >
                      <img
                        src={item.product.images?.[0] ?? '/placeholder-product.webp'}
                        alt={item.product.name}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{item.product.name}</p>
                        <p className="text-xs text-muted-foreground">{item.product.brand?.name}</p>
                      </div>
                    </Link>
                    <div className="shrink-0 flex items-center gap-2">
                      <span className="text-sm font-semibold">{formatPrice(Number(item.product.price))}</span>
                      <Link
                        to={`/product/${item.product.brand?.slug}/${item.product.slug}`}
                        className="p-1.5 text-muted-foreground hover:text-primary transition-colors"
                        aria-label="Перейти к товару"
                      >
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">Нет сохранённых товаров</p>
            )}
          </CardContent>
        </Card>

        <div className="mt-10 pt-6 border-t border-border/50">
          <Button
            variant="outline"
            className="w-full border-destructive/40 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
          >
            Выйти
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
