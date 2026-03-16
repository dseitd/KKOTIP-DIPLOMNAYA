import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice } from '@/lib/utils';
import { GeolocationFill } from '@/components/address/GeolocationFill';
import type { Order, UserAddress } from '@/types';
import { MapPin, Plus, Pencil, Trash2 } from 'lucide-react';

const emptyAddress = {
  label: '',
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
  const { user, isAuthenticated } = useAuthStore();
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
      label: addr.label ?? '',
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
                <div>
                  <p className="text-sm text-muted-foreground">Роль</p>
                  <p className="font-medium">
                    {user?.role === 'CUSTOMER'
                      ? 'Клиент'
                      : user?.role === 'BRAND_OWNER'
                      ? 'Владелец бренда'
                      : user?.role === 'ADMIN'
                      ? 'Админ'
                      : user?.role}
                  </p>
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
                  {addr.label && <p className="font-medium text-sm">{addr.label}</p>}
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
                    }))
                  }
                  className="mb-2"
                />
                <Input
                  placeholder="Название (Дом, Работа, Маме на подарок)"
                  value={addressForm.label}
                  onChange={(e) => setAddressForm((f) => ({ ...f, label: e.target.value }))}
                  className="bg-background border-border"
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
                  <CardContent className="flex justify-between items-center py-4">
                    <div>
                      <p className="font-medium">Заказ #{order.id.slice(0, 8)}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString('ru-RU')} ·{' '}
                        {order.status}
                      </p>
                    </div>
                    <p className="font-bold text-primary">
                      {formatPrice(order.total)}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">Заказов пока нет</p>
        )}
      </div>
    </motion.div>
  );
}
