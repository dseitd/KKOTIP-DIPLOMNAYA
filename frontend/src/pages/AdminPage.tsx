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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-home-page'] }),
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
  const { data } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () =>
      api.get<{ items: User[] }>('/admin/users'),
  });
  const queryClient = useQueryClient();
  const toggle = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/users/${id}/toggle`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  return (
    <div className="space-y-3">
      {(data?.items ?? []).map((u) => (
        <div
          key={u.id}
          className="flex items-center justify-between rounded-lg border border-border bg-card p-4"
        >
          <div>
            <p className="font-medium">{u.name}</p>
            <p className="text-sm text-muted-foreground">{u.email} · {u.role}</p>
          </div>
          <Button
            size="sm"
            variant={u.isActive ? 'destructive' : 'default'}
            onClick={() => toggle.mutate(u.id)}
          >
            {u.isActive ? 'Заблокировать' : 'Разблокировать'}
          </Button>
        </div>
      ))}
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

  return (
    <div className="space-y-3">
      {(brands ?? []).map((b) => (
        <div
          key={b.id}
          className="flex items-center justify-between rounded-lg border border-border bg-card p-4"
        >
          <div>
            <p className="font-medium">{b.name}</p>
            <p className="text-sm text-muted-foreground">/{b.slug}</p>
          </div>
          {!b.isVerified && (
            <Button size="sm" onClick={() => verify.mutate(b.id)}>
              Верифицировать
            </Button>
          )}
          {b.isVerified && (
            <span className="text-xs text-primary font-medium">✓ Верифицирован</span>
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
