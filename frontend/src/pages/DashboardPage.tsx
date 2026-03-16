import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard,
  Package,
  Store,
  ShoppingCart,
  Users,
  BarChart3,
  Plus,
  Pencil,
  Trash2,
  ChevronRight,
  Truck,
  Loader2,
  Upload,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ProductForm, type ProductFormData } from '@/components/dashboard/ProductForm';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';
import type { Brand, Product, OrderStatus } from '@/types';

type Tab = 'overview' | 'products' | 'brand' | 'orders' | 'cart';

const ORDER_STATUS_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'PENDING', label: 'Оформлен' },
  { status: 'PAID', label: 'Оплачен' },
  { status: 'PROCESSING', label: 'В обработке' },
  { status: 'SHIPPED', label: 'Передан в доставку' },
  { status: 'DELIVERED', label: 'Доставлен' },
];

interface BrandOrder {
  id: string;
  status: OrderStatus;
  total: number;
  shippingAddress: Record<string, unknown>;
  contactEmail: string;
  contactPhone?: string;
  createdAt: string;
  user?: { id: string; email: string; name: string };
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    size?: string;
    color?: string;
    product: { id: string; name: string; slug: string; images: string[]; price: number; brandId: string };
  }>;
}

interface CartInsightItem {
  id: string;
  quantity: number;
  size: string;
  color: string;
  product: { id: string; name: string; slug: string; images: string[]; price: number };
  user: { id: string; email: string; name: string };
  updatedAt: string;
}

export function DashboardPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [productFormMode, setProductFormMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('');

  const { data: brand, isLoading: brandLoading } = useQuery({
    queryKey: ['brand', 'my'],
    queryFn: () => api.get<Brand>('/brands/my/brand'),
    enabled: !!user && user.role === 'BRAND_OWNER',
  });

  const { data: stats } = useQuery({
    queryKey: ['brand-stats', brand?.id],
    queryFn: () =>
      api.get<{ totalOrders: number; pendingOrders: number; totalRevenue: number; totalProducts: number }>(
        `/brands/${brand!.id}/stats`,
      ),
    enabled: !!brand?.id,
  });

  const { data: productsResp } = useQuery({
    queryKey: ['products', 'brand', brand?.id],
    queryFn: () => api.get<{ items: Product[]; total: number }>(`/products?brandId=${brand!.id}&limit=100`),
    enabled: !!brand?.id,
  });

  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ['brand-orders', brand?.id, orderStatusFilter],
    queryFn: () =>
      api.get<BrandOrder[]>(
        `/brands/${brand!.id}/orders${orderStatusFilter ? `?status=${orderStatusFilter}` : ''}`,
      ),
    enabled: !!brand?.id,
  });

  const { data: cartInsights } = useQuery({
    queryKey: ['brand-cart-insights', brand?.id],
    queryFn: () => api.get<CartInsightItem[]>(`/brands/${brand!.id}/cart-insights`),
    enabled: !!brand?.id && activeTab === 'cart',
  });

  const updateBrand = useMutation({
    mutationFn: (dto: Partial<Brand>) => api.patch(`/brands/${brand!.id}`, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand', 'my'] });
      toast.success('Бренд обновлён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const createProduct = useMutation({
    mutationFn: (data: ProductFormData) => api.post<Product>('/products', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', 'brand', brand?.id] });
      queryClient.invalidateQueries({ queryKey: ['brand-stats', brand?.id] });
      setProductFormMode('list');
      toast.success('Товар создан');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const updateProduct = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProductFormData> }) =>
      api.patch(`/products/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', 'brand', brand?.id] });
      queryClient.invalidateQueries({ queryKey: ['brand-stats', brand?.id] });
      setEditingProduct(null);
      setProductFormMode('list');
      toast.success('Товар обновлён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const deleteProduct = useMutation({
    mutationFn: (id: string) => api.delete(`/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', 'brand', brand?.id] });
      queryClient.invalidateQueries({ queryKey: ['brand-stats', brand?.id] });
      toast.success('Товар скрыт');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const updateOrderStatus = useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: OrderStatus }) =>
      api.patch(`/orders/${orderId}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand-orders', brand?.id] });
      queryClient.invalidateQueries({ queryKey: ['brand-stats', brand?.id] });
      toast.success('Статус заказа обновлён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  if (!user || user.role !== 'BRAND_OWNER') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Доступ только для владельцев брендов</p>
      </div>
    );
  }

  if (brandLoading || !brand) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">
          {brandLoading ? 'Загрузка...' : 'Бренд не найден. Создайте бренд в профиле.'}
        </p>
      </div>
    );
  }

  const products = productsResp?.items ?? [];
  const tabs: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Обзор', icon: LayoutDashboard },
    { id: 'products', label: 'Товары', icon: Package },
    { id: 'brand', label: 'Бренд', icon: Store },
    { id: 'orders', label: 'Заказы', icon: ShoppingCart },
    { id: 'cart', label: 'В корзинах', icon: Users },
  ];

  if (activeTab === 'products' && (productFormMode === 'add' || editingProduct)) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6">
        <Button variant="ghost" className="mb-4" onClick={() => { setProductFormMode('list'); setEditingProduct(null); }}>
          ← К списку товаров
        </Button>
        <ProductForm
          product={editingProduct ?? undefined}
          onSubmit={async (data) => {
            if (editingProduct) {
              await updateProduct.mutateAsync({
                id: editingProduct.id,
                data: {
                  name: data.name,
                  description: data.description,
                  price: data.price,
                  comparePrice: data.comparePrice,
                  images: data.images,
                  videos: data.videos,
                  sizes: data.sizes,
                  color: data.color,
                  colorName: data.colorName,
                  category: data.category,
                  tags: data.tags,
                  stock: data.stock,
                  totalEdition: data.totalEdition,
                  isLimited: data.isLimited,
                },
              });
            } else {
              await createProduct.mutateAsync(data);
            }
          }}
          onCancel={() => { setProductFormMode('list'); setEditingProduct(null); }}
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto max-w-7xl px-4 py-8 lg:px-8"
    >
      <h1 className="text-3xl font-bold mb-2">Панель бренда</h1>
      <p className="text-muted-foreground mb-8">Управление товарами и заказами · {brand.name}</p>

      <div className="flex gap-2 mb-8 flex-wrap">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={16} />
            {tab.label}
          </Button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <OverviewTab stats={stats} brand={brand} />
      )}
      {activeTab === 'products' && (
        <ProductsTab
          products={products}
          brandSlug={brand.slug}
          onAdd={() => setProductFormMode('add')}
          onEdit={(p) => { setEditingProduct(p); setProductFormMode('edit'); }}
          onDelete={(id) => deleteProduct.mutate(id)}
        />
      )}
      {activeTab === 'brand' && (
        <BrandTab brand={brand} onSave={(dto) => updateBrand.mutate(dto)} isSaving={updateBrand.isPending} />
      )}
      {activeTab === 'orders' && (
        <OrdersTab
          orders={orders ?? []}
          ordersLoading={ordersLoading}
          statusFilter={orderStatusFilter}
          onStatusFilterChange={setOrderStatusFilter}
          onStatusChange={(orderId, status) => updateOrderStatus.mutate({ orderId, status })}
          isUpdating={updateOrderStatus.isPending}
        />
      )}
      {activeTab === 'cart' && <CartInsightsTab items={cartInsights ?? []} />}
    </motion.div>
  );
}

function OverviewTab({
  stats,
  brand,
}: {
  stats?: { totalOrders: number; pendingOrders: number; totalRevenue: number; totalProducts: number };
  brand: Brand;
}) {
  const cards = [
    { label: 'Товаров в каталоге', value: stats?.totalProducts ?? 0, icon: Package },
    { label: 'Всего заказов', value: stats?.totalOrders ?? 0, icon: BarChart3 },
    { label: 'Ожидают отправки', value: stats?.pendingOrders ?? 0, icon: Truck },
    { label: 'Выручка (₽)', value: formatPrice(stats?.totalRevenue ?? 0), icon: LayoutDashboard },
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <c.icon size={16} />
                {c.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{c.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Бренд</CardTitle>
          <p className="text-sm text-muted-foreground">{brand.description ?? 'Без описания'}</p>
        </CardHeader>
      </Card>
    </div>
  );
}

function ProductsTab({
  products,
  brandSlug,
  onAdd,
  onEdit,
  onDelete,
}: {
  products: Product[];
  brandSlug: string;
  onAdd: () => void;
  onEdit: (p: Product) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Товары</h2>
        <Button onClick={onAdd}>
          <Plus size={16} />
          Добавить товар
        </Button>
      </div>
      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left p-3">Товар</th>
              <th className="text-left p-3">Цена</th>
              <th className="text-left p-3">Остаток</th>
              <th className="text-right p-3">Действия</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-muted-foreground">
                  Нет товаров. Добавьте первый.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="border-t border-border hover:bg-muted/30">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {p.images?.[0] && (
                        <img
                          src={p.images[0]}
                          alt=""
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <a
                          href={`/product/${brandSlug}/${p.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline"
                        >
                          Открыть на сайте
                        </a>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">{formatPrice(Number(p.price))}</td>
                  <td className="p-3">{p.stock}</td>
                  <td className="p-3 text-right">
                    <Button variant="ghost" size="icon" onClick={() => onEdit(p)}>
                      <Pencil size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(p.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BrandTab({
  brand,
  onSave,
  isSaving,
}: {
  brand: Brand;
  onSave: (dto: Partial<Brand>) => void;
  isSaving: boolean;
}) {
  const [name, setName] = useState(brand.name);
  const [slug, setSlug] = useState(brand.slug);
  const [description, setDescription] = useState(brand.description ?? '');
  const [logo, setLogo] = useState(brand.logo ?? '');
  const [coverImage, setCoverImage] = useState(brand.coverImage ?? '');
  const [uploading, setUploading] = useState<'logo' | 'cover' | null>(null);

  const handleFileUpload = async (file: File, type: 'logo' | 'cover') => {
    if (!file.type.match(/^image\/(jpeg|png|webp|gif)$/)) {
      toast.error('Только JPG, PNG, WebP или GIF');
      return;
    }
    setUploading(type);
    try {
      const result = await api.upload<{ url: string }>('/upload/image', file);
      if (type === 'logo') setLogo(result.url);
      else setCoverImage(result.url);
      toast.success(type === 'logo' ? 'Логотип загружен' : 'Обложка загружена');
    } catch (e: unknown) {
      toast.error((e as { message?: string })?.message ?? 'Ошибка загрузки');
    } finally {
      setUploading(null);
    }
  };

  return (
    <Card className="p-6 max-w-2xl">
      <h2 className="text-xl font-bold mb-4">Редактирование бренда</h2>
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-1.5 block">Название</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="text-sm font-medium mb-1.5 block">Slug (URL)</label>
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} />
        </div>
        <div>
          <label className="text-sm font-medium mb-1.5 block">Описание</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full min-h-[100px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="text-sm font-medium mb-1.5 block">Логотип</label>
          <p className="text-xs text-muted-foreground mb-2">Только загрузка файла (JPG, PNG, WebP, GIF)</p>
          <div className="flex items-center gap-4">
            {logo && (
              <img src={logo} alt="Логотип" className="w-16 h-16 rounded-lg object-contain border border-border" />
            )}
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                disabled={uploading !== null}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file, 'logo');
                  e.target.value = '';
                }}
              />
              <span className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-border bg-background hover:bg-muted text-sm font-medium">
                {uploading === 'logo' ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                {logo ? 'Заменить' : 'Загрузить логотип'}
              </span>
            </label>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium mb-1.5 block">Обложка</label>
          <p className="text-xs text-muted-foreground mb-2">Только загрузка файла (JPG, PNG, WebP, GIF)</p>
          <div className="flex items-center gap-4">
            {coverImage && (
              <img src={coverImage} alt="Обложка" className="w-24 h-16 rounded-lg object-cover border border-border" />
            )}
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                disabled={uploading !== null}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file, 'cover');
                  e.target.value = '';
                }}
              />
              <span className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-border bg-background hover:bg-muted text-sm font-medium">
                {uploading === 'cover' ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                {coverImage ? 'Заменить' : 'Загрузить обложку'}
              </span>
            </label>
          </div>
        </div>
        <Button
          disabled={isSaving}
          onClick={() =>
            onSave({ name, slug, description: description || undefined, logo: logo || undefined, coverImage: coverImage || undefined })
          }
        >
          {isSaving ? <Loader2 size={16} className="animate-spin" /> : 'Сохранить'}
        </Button>
      </div>
    </Card>
  );
}

function OrdersTab({
  orders,
  ordersLoading,
  statusFilter,
  onStatusFilterChange,
  onStatusChange,
  isUpdating,
}: {
  orders: BrandOrder[];
  ordersLoading: boolean;
  statusFilter: string;
  onStatusFilterChange: (s: string) => void;
  onStatusChange: (orderId: string, status: OrderStatus) => void;
  isUpdating: boolean;
}) {
  const statusOptions = [
    '',
    'PENDING',
    'PAID',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
    'REFUNDED',
  ];
  const statusLabels: Record<string, string> = {
    PENDING: 'Оформлен',
    PAID: 'Оплачен',
    PROCESSING: 'В обработке',
    SHIPPED: 'В пути',
    DELIVERED: 'Доставлен',
    CANCELLED: 'Отменён',
    REFUNDED: 'Возврат',
  };
  if (ordersLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm text-muted-foreground">Фильтр по статусу:</span>
        {statusOptions.map((s) => (
          <Button
            key={s || 'all'}
            variant={statusFilter === s ? 'default' : 'outline'}
            size="sm"
            onClick={() => onStatusFilterChange(s)}
          >
            {s ? statusLabels[s] ?? s : 'Все'}
          </Button>
        ))}
      </div>
      <div className="space-y-4">
        {orders.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center">Нет заказов</p>
        ) : (
          orders.map((order) => (
            <Card key={order.id} className="p-4">
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <p className="font-medium">
                    Заказ #{order.id.slice(0, 8)} · {formatPrice(Number(order.total))}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {order.user?.name ?? '—'} · {order.contactEmail}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleString('ru-RU')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={order.status}
                    onChange={(e) => onStatusChange(order.id, e.target.value as OrderStatus)}
                    disabled={isUpdating}
                    className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm"
                  >
                    {statusOptions.filter(Boolean).map((s) => (
                      <option key={s} value={s}>{statusLabels[s] ?? s}</option>
                    ))}
                  </select>
                </div>
              </div>
              {/* Шаги логистики */}
              <div className="mt-4 flex flex-wrap gap-2 items-center">
                {ORDER_STATUS_STEPS.map((step, i) => {
                  const isActive = step.status === order.status;
                  const isPast = ORDER_STATUS_STEPS.findIndex((s) => s.status === order.status) > i;
                  return (
                    <span key={step.status} className="flex items-center gap-1">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          isActive ? 'bg-primary text-primary-foreground' : isPast ? 'bg-muted' : 'bg-muted/50 text-muted-foreground'
                        }`}
                      >
                        {step.label}
                      </span>
                      {i < ORDER_STATUS_STEPS.length - 1 && <ChevronRight size={12} className="text-muted-foreground" />}
                    </span>
                  );
                })}
              </div>
              <div className="mt-3 text-sm">
                Адрес: {typeof order.shippingAddress === 'object' && order.shippingAddress !== null
                  ? (() => {
                      const a = order.shippingAddress as { city?: string; street?: string; zip?: string };
                      return [a.city, a.street, a.zip].filter(Boolean).join(', ') || '—';
                    })()
                  : '—'}
              </div>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.product.name} × {item.quantity} — {formatPrice(Number(item.price) * item.quantity)}
                  </li>
                ))}
              </ul>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function CartInsightsTab({ items }: { items: CartInsightItem[] }) {
  return (
    <div>
      <p className="text-muted-foreground mb-4">
        Пользователи, у которых товары вашего бренда лежат в корзине
      </p>
      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left p-3">Клиент</th>
              <th className="text-left p-3">Товар</th>
              <th className="text-left p-3">Кол-во</th>
              <th className="text-left p-3">Обновлено</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-muted-foreground">
                  Никто пока не добавил ваши товары в корзину
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="border-t border-border">
                  <td className="p-3">
                    <p className="font-medium">{item.user.name}</p>
                    <p className="text-xs text-muted-foreground">{item.user.email}</p>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {item.product.images?.[0] && (
                        <img src={item.product.images[0]} alt="" className="w-10 h-10 rounded object-cover" />
                      )}
                      <span>{item.product.name}</span>
                    </div>
                  </td>
                  <td className="p-3">{item.quantity}</td>
                  <td className="p-3 text-muted-foreground">
                    {new Date(item.updatedAt).toLocaleString('ru-RU')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
