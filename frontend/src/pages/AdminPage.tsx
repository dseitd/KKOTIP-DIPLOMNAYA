import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BarChart3, Users, Package, Shield, Palette, FileText, MessageCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { PageBuilder } from '@/components/editor/PageBuilder';
import { useAuthStore } from '@/stores/auth.store';
import { cn, formatPrice } from '@/lib/utils';
import { blurPlaceholderUrl, thumbUrl } from '@/lib/images';
import { ProgressiveImage } from '@/components/media/ProgressiveImage';
import { useSiteStore } from '@/stores/site.store';
import type { User, Brand, PageSection, SitePage } from '@/types';
import { Link, useNavigate } from 'react-router';

type Tab = 'stats' | 'users' | 'brands' | 'support' | 'audit' | 'editor';

export function AdminPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const siteName = useSiteStore((s) => s.siteName);
  const [activeTab, setActiveTab] = useState<Tab>('stats');
  const queryClient = useQueryClient();
  const logout = useAuthStore((s) => s.logout);

  const { data: homePage } = useQuery({
    queryKey: ['admin-home-page'],
    queryFn: () => api.get<SitePage>('/pages/home'),
  });

  const saveHomePage = useMutation({
    mutationFn: async (sections: PageSection[]): Promise<void> => {
      await api.put('/pages/site/home', { sections, isPublished: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-home-page'] });
      // чтобы публичная главная сразу подхватила изменения
      queryClient.invalidateQueries({ queryKey: ['pages', 'home'] });
    },
  });

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Доступ запрещён</p>
      </div>
    );
  }

  const tabs = [
    { id: 'stats' as Tab, label: 'Статистика', icon: BarChart3 },
    { id: 'users' as Tab, label: 'Пользователи', icon: Users },
    { id: 'brands' as Tab, label: 'Бренды', icon: Package },
    { id: 'support' as Tab, label: 'Поддержка', icon: MessageCircle },
    { id: 'audit' as Tab, label: 'Audit Log', icon: Shield },
    { id: 'editor' as Tab, label: 'Главная страница', icon: Palette },
  ];

  if (activeTab === 'editor') {
    return (
      <div>
        <div className="border-b border-border bg-card px-4 py-2">
          <Button size="sm" variant="ghost" onClick={() => setActiveTab('stats')}>
            ← Назад к админ-панели
          </Button>
        </div>
        <PageBuilder
          sections={homePage?.sections ?? []}
          onSave={(sections) => saveHomePage.mutateAsync(sections)}
          title={`Главная страница ${siteName}`}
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
      <div className="flex items-center justify-between gap-3 mb-8">
        <h1 className="text-3xl font-bold">Админ-панель</h1>
        <Button
          variant="outline"
          className="h-9 px-3 text-sm"
          onClick={async () => {
            await logout();
            navigate('/');
          }}
        >
          Выйти
        </Button>
      </div>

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

      {activeTab === 'stats' && <StatsTab />}
      {activeTab === 'users' && <UsersTab />}
      {activeTab === 'brands' && <BrandsTab />}
      {activeTab === 'support' && <SupportTab />}
      {activeTab === 'audit' && <AuditTab />}
    </motion.div>
  );
}

type SupportRequest = {
  id: string;
  status: 'NEW' | 'READ' | 'CLOSED';
  name?: string | null;
  email?: string | null;
  subject?: string | null;
  message: string;
  createdAt: string;
  user?: { id: string; email: string; name: string } | null;
};

function SupportTab() {
  const [status, setStatus] = useState<'NEW' | 'READ' | 'CLOSED' | ''>('');
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-support', status],
    queryFn: () =>
      api.get<{
        items: SupportRequest[];
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      }>(`/support?${status ? `status=${status}` : ''}`),
    retry: 1,
  });

  const updateStatus = useMutation({
    mutationFn: (vars: { id: string; status: 'NEW' | 'READ' | 'CLOSED' }) =>
      api.patch(`/support/${vars.id}/status`, { status: vars.status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-support'] });
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={status === '' ? 'default' : 'outline'}
          onClick={() => setStatus('')}
          className="h-8"
        >
          Все
        </Button>
        <Button
          size="sm"
          variant={status === 'NEW' ? 'default' : 'outline'}
          onClick={() => setStatus('NEW')}
          className="h-8"
        >
          Новые
        </Button>
        <Button
          size="sm"
          variant={status === 'READ' ? 'default' : 'outline'}
          onClick={() => setStatus('READ')}
          className="h-8"
        >
          Прочитанные
        </Button>
        <Button
          size="sm"
          variant={status === 'CLOSED' ? 'default' : 'outline'}
          onClick={() => setStatus('CLOSED')}
          className="h-8"
        >
          Закрытые
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Загрузка обращений…</p>
      ) : isError ? (
        <p className="text-sm text-destructive">
          {(error as any)?.message ? String((error as any).message) : 'Не удалось загрузить обращения'}
        </p>
      ) : (data?.items?.length ?? 0) === 0 ? (
        <p className="text-sm text-muted-foreground">Обращений нет</p>
      ) : (
        <div className="space-y-3">
          {data!.items.map((r) => (
            <div key={r.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {r.subject?.trim() || 'Обращение в поддержку'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(r.createdAt).toLocaleString()}
                    {' · '}
                    {r.user?.email || r.email || 'без email'}
                    {r.user?.name || r.name ? ` · ${(r.user?.name || r.name)}` : ''}
                  </p>
                </div>
                <span
                  className={cn(
                    'text-[11px] font-bold px-2 py-1 rounded-full border shrink-0',
                    r.status === 'NEW' && 'border-amber-400/30 bg-amber-500/10 text-amber-300',
                    r.status === 'READ' && 'border-sky-400/30 bg-sky-500/10 text-sky-300',
                    r.status === 'CLOSED' && 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                  )}
                >
                  {r.status === 'NEW' ? 'НОВОЕ' : r.status === 'READ' ? 'ПРОЧИТАНО' : 'ЗАКРЫТО'}
                </span>
              </div>

              <p className="mt-3 text-sm text-foreground/90 whitespace-pre-wrap">
                {r.message}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8"
                  disabled={updateStatus.isPending || r.status === 'READ'}
                  onClick={() => updateStatus.mutate({ id: r.id, status: 'READ' })}
                >
                  Прочитано
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8"
                  disabled={updateStatus.isPending || r.status === 'CLOSED'}
                  onClick={() => updateStatus.mutate({ id: r.id, status: 'CLOSED' })}
                >
                  Закрыть
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatsTab() {
  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () =>
      api.get<{
        users: number;
        brands: number;
        products: number;
        orders: number;
        revenue: number;
      }>('/admin/stats'),
  });

  const cards = [
    { label: 'Пользователи', value: stats?.users ?? 0, icon: Users },
    { label: 'Бренды', value: stats?.brands ?? 0, icon: Package },
    { label: 'Товары', value: stats?.products ?? 0, icon: Package },
    { label: 'Заказы', value: stats?.orders ?? 0, icon: FileText },
    { label: 'Выручка', value: formatPrice(stats?.revenue ?? 0), icon: BarChart3 },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <card.icon size={14} /> {card.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{card.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function UsersTab() {
  const [search, setSearch] = useState('');
  const { data, isFetching } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () =>
      api.get<{ items: User[] }>(
        `/admin/users${search ? `?email=${encodeURIComponent(search)}` : ''}`,
      ),
    // Чтобы роль менялась "сразу" и не было ощущения рассинхрона с вкладкой Бренды/главной
    staleTime: 0,
  });
  const queryClient = useQueryClient();
  const toggle = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/users/${id}/toggle`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['admin-users'], exact: false }),
  });

  const setRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: User['role'] }) =>
      api.patch(`/admin/users/${id}/role`, { role }),
    onMutate: async ({ id, role }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-users'], exact: false });
      const prev = queryClient.getQueriesData<{ items: User[] }>({
        queryKey: ['admin-users'],
      });

      // Оптимистично обновляем роль, чтобы в UI сразу отразилось
      queryClient.setQueriesData<{ items: User[] }>(
        { queryKey: ['admin-users'], exact: false },
        (old) => {
          if (!old?.items) return old;
          return {
            ...old,
            items: old.items.map((u) => (u.id === id ? { ...u, role } : u)),
          };
        },
      );

      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      // Откат оптимистичного апдейта
      ctx?.prev?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['admin-brands'], exact: false });
    },
  });

  const removeUser = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/users/${id}`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['admin-users'], exact: false }),
  });

  const roleLabel = (role: User['role']) => {
    switch (role) {
      case 'CUSTOMER':
        return 'Клиент';
      case 'BRAND_OWNER':
        return 'Владелец бренда';
      case 'ADMIN':
        return 'Админ';
      default:
        return role;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="email"
          placeholder="Поиск по email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-9 w-full sm:max-w-xs rounded-md border border-border bg-background px-3 text-sm"
        />
        {isFetching && (
          <span className="text-xs text-muted-foreground">Обновление списка…</span>
        )}
      </div>
      <div className="space-y-3">
        {(data?.items ?? []).map((u) => (
          // В системе один главный админ: его нельзя заблокировать и сменить роль
          <div
            key={u.id}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-lg border border-border bg-card p-4 gap-4"
          >
            <div className="min-w-0">
              <p className="font-medium truncate">{u.name || 'Без имени'}</p>
              <p className="text-sm text-muted-foreground truncate">
                {u.email}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Роль:{' '}
                <span className="font-medium">
                  {u.role === 'ADMIN' ? 'Главный админ' : roleLabel(u.role)}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              {u.role === 'ADMIN' ? (
                <div className="h-9 px-3 inline-flex items-center rounded-md border border-border bg-muted text-xs text-muted-foreground">
                  Главный админ
                </div>
              ) : (
                <select
                  className="h-9 rounded-md border border-border bg-background px-2 text-xs w-full sm:w-auto"
                  value={u.role}
                  onChange={(e) =>
                    setRole.mutate({ id: u.id, role: e.target.value as User['role'] })
                  }
                >
                  <option value="CUSTOMER">Клиент</option>
                  <option value="BRAND_OWNER">Владелец бренда</option>
                </select>
              )}
              <Button
                size="sm"
                variant={u.isActive ? 'destructive' : 'default'}
                disabled={u.role === 'ADMIN'}
                onClick={() => toggle.mutate(u.id)}
                className="h-8 px-3 text-xs w-full sm:w-auto"
              >
                {u.isActive ? 'Заблокировать' : 'Разблокировать'}
              </Button>
              {u.role !== 'ADMIN' && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 px-3 text-xs text-destructive hover:text-destructive w-full sm:w-auto"
                  onClick={() => {
                    if (
                      window.confirm(
                        'Удалить пользователя? Нельзя удалить пользователя с брендом или заказами.',
                      )
                    ) {
                      removeUser.mutate(u.id);
                    }
                  }}
                >
                  Удалить
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BrandsTab() {
  const [openBrandId, setOpenBrandId] = useState<string | null>(null);
  const { data: brands, isLoading, isError, error } = useQuery({
    queryKey: ['admin-brands'],
    queryFn: () => api.get<Brand[]>('/admin/brands'),
  });
  const queryClient = useQueryClient();
  const verify = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/brands/${id}/verify`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-brands'] }),
  });
  const toggleActive = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/brands/${id}/toggle-active`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      // Обновляем витрину
      queryClient.invalidateQueries({ queryKey: ['brands'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['products'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['products', 'featured'], exact: false });
    },
  });

  const { data: brandProducts, isFetching: productsFetching } = useQuery({
    queryKey: ['admin-brand-products', openBrandId],
    queryFn: () => api.get<Array<{ id: string; name: string; slug: string; images: string[]; price: number; stock: number; isActive: boolean; color?: string | null; colorName?: string | null }>>(
      `/admin/brands/${openBrandId}/products`,
    ),
    enabled: !!openBrandId,
  });

  const toggleProductActive = useMutation({
    mutationFn: (productId: string) => api.patch(`/admin/products/${productId}/toggle-active`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brand-products', openBrandId] });
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      // Обновляем витрину
      queryClient.invalidateQueries({ queryKey: ['products'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['products', 'featured'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['brands'], exact: false });
    },
  });

  const deleteProduct = useMutation({
    mutationFn: (productId: string) => api.delete(`/admin/products/${productId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brand-products', openBrandId] });
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      queryClient.invalidateQueries({ queryKey: ['products'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['products', 'featured'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['brands'], exact: false });
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/brands/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      queryClient.invalidateQueries({ queryKey: ['admin-users'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['brands'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['products'], exact: false });
    },
  });

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Загрузка брендов…</p>;
  }

  if (isError) {
    const msg =
      error && typeof error === 'object' && 'message' in error
        ? String((error as { message: string }).message)
        : 'Не удалось загрузить бренды';
    return <p className="text-sm text-destructive">{msg}</p>;
  }

  return (
    <div className="space-y-3">
      {(brands ?? []).map((b) => (
        <div key={b.id} className="rounded-lg border border-border bg-card">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 gap-3">
            <div className="min-w-0">
              <p className="font-medium truncate">{b.name}</p>
              <p className="text-sm text-muted-foreground truncate">
                <Link
                  to={`/brand/${b.slug}`}
                  className="text-primary hover:underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  /{b.slug}
                </Link>
              </p>
              {b.isActive === false && (
                <p className="text-xs text-muted-foreground mt-1">Бренд скрыт (на витрине не показывается)</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              {!b.isVerified && (
                <Button size="sm" className="h-8 px-3 text-xs" onClick={() => verify.mutate(b.id)}>
                  Верифицировать
                </Button>
              )}
              {b.isVerified && (
                <span className="text-xs text-primary font-medium">✓ Верифицирован</span>
              )}
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-3 text-xs"
                onClick={() => setOpenBrandId((prev) => (prev === b.id ? null : b.id))}
              >
                {openBrandId === b.id ? 'Скрыть список' : 'Товары'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-3 text-xs"
                onClick={() => toggleActive.mutate(b.id)}
              >
                {b.isActive === false ? 'Показать бренд' : 'Скрыть бренд'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className={cn('h-8 px-3 text-xs text-destructive hover:text-destructive', 'sm:w-auto')}
                onClick={() => {
                  if (window.confirm('Удалить бренд? Владелец потеряет статус владельца.')) {
                    remove.mutate(b.id);
                  }
                }}
              >
                Удалить
              </Button>
            </div>
          </div>

          {openBrandId === b.id && (
            <div className="border-t border-border p-4">
              {productsFetching ? (
                <p className="text-sm text-muted-foreground">Загрузка товаров…</p>
              ) : (brandProducts?.length ?? 0) === 0 ? (
                <p className="text-sm text-muted-foreground">Товаров нет</p>
              ) : (
                <div className="space-y-2">
                  {brandProducts!.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 rounded-lg border border-border bg-muted/10 px-3 py-2"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-10 w-10 rounded-lg overflow-hidden bg-muted shrink-0 border border-border/60">
                          <ProgressiveImage
                            src={thumbUrl(p.images?.[0], { w: 96, q: 55 })}
                            placeholderSrc={blurPlaceholderUrl(p.images?.[0])}
                            fallbackSrc={p.images?.[0]}
                            alt={p.name}
                            className="h-full w-full"
                            imgClassName="object-cover"
                            loading="lazy"
                            fetchPriority="low"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className={cn('text-sm font-medium truncate', p.isActive ? 'text-foreground' : 'text-muted-foreground')}>
                            {p.name}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            /{p.slug} · {formatPrice(Number(p.price))} · остаток {p.stock}
                            {(p.colorName || p.color) ? ` · ${p.colorName || p.color}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 px-3 text-xs flex-1 sm:flex-none"
                          onClick={() => toggleProductActive.mutate(p.id)}
                        >
                          {p.isActive ? 'Скрыть' : 'Показать'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 px-3 text-xs text-destructive hover:text-destructive flex-1 sm:flex-none"
                          onClick={() => {
                            if (window.confirm('Удалить товар? Это действие нельзя отменить.')) {
                              deleteProduct.mutate(p.id);
                            }
                          }}
                        >
                          Удалить
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function AuditTab() {
  const { data } = useQuery({
    queryKey: ['admin-audit'],
    queryFn: () =>
      api.get<{
        items: Array<{
          id: string;
          action: string;
          entity: string;
          createdAt: string;
          ipAddress?: string;
          user?: { email: string; name: string };
        }>;
      }>('/admin/audit'),
  });

  return (
    <div className="space-y-2">
      {(data?.items ?? []).map((log) => (
        <div
          key={log.id}
          className="flex items-center gap-4 rounded-lg border border-border bg-card p-3 text-sm"
        >
          <span className="text-xs text-muted-foreground w-36 flex-shrink-0">
            {new Date(log.createdAt).toLocaleString('ru-RU')}
          </span>
          <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">{log.action}</span>
          <span className="text-muted-foreground">{log.user?.email ?? 'System'}</span>
          {log.ipAddress && (
            <span className="text-xs text-muted-foreground ml-auto">{log.ipAddress}</span>
          )}
        </div>
      ))}
    </div>
  );
}
