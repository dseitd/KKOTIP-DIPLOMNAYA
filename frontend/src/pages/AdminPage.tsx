import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BarChart3, Users, Package, Shield, Palette, FileText } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { PageBuilder } from '@/components/editor/PageBuilder';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice } from '@/lib/utils';
import type { User, Brand, PageSection, SitePage } from '@/types';
import { Link } from 'react-router';

type Tab = 'stats' | 'users' | 'brands' | 'audit' | 'editor';

export function AdminPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<Tab>('stats');
  const queryClient = useQueryClient();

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
          title="Главная страница MERCHWORK"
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
      <h1 className="text-3xl font-bold mb-8">Админ-панель</h1>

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
      {activeTab === 'audit' && <AuditTab />}
    </motion.div>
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
          className="h-9 w-full max-w-xs rounded-md border border-border bg-background px-3 text-sm"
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
            className="flex items-center justify-between rounded-lg border border-border bg-card p-4 gap-4"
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
            <div className="flex items-center gap-3">
              {u.role === 'ADMIN' ? (
                <div className="h-9 px-3 inline-flex items-center rounded-md border border-border bg-muted text-xs text-muted-foreground">
                  Главный админ
                </div>
              ) : (
                <select
                  className="h-9 rounded-md border border-border bg-background px-2 text-xs"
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
              >
                {u.isActive ? 'Заблокировать' : 'Разблокировать'}
              </Button>
              {u.role !== 'ADMIN' && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive hover:text-destructive"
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
  const { data: brands } = useQuery({
    queryKey: ['admin-brands'],
    queryFn: () => api.get<Brand[]>('/brands'),
  });
  const queryClient = useQueryClient();
  const verify = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/brands/${id}/verify`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-brands'] }),
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/brands/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      queryClient.invalidateQueries({ queryKey: ['admin-users'], exact: false });
    },
  });

  return (
    <div className="space-y-3">
      {(brands ?? []).map((b) => (
        <div
          key={b.id}
          className="flex items-center justify-between rounded-lg border border-border bg-card p-4"
        >
          <div>
            <p className="font-medium">{b.name}</p>
            <p className="text-sm text-muted-foreground">
              <Link
                to={`/brand/${b.slug}`}
                className="text-primary hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                /{b.slug}
              </Link>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!b.isVerified && (
              <Button size="sm" onClick={() => verify.mutate(b.id)}>
                Верифицировать
              </Button>
            )}
            {b.isVerified && (
              <span className="text-xs text-primary font-medium">✓ Верифицирован</span>
            )}
            <Button
              size="sm"
              variant="outline"
              className="text-destructive hover:text-destructive"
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
