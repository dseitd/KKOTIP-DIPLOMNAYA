import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { StatCard } from '@/components/dashboard/StatCard';
import { AreaChartWidget } from '@/components/charts/AreaChartWidget';
import { BarChartWidget } from '@/components/charts/BarChartWidget';
import { DonutChartWidget } from '@/components/charts/DonutChartWidget';
import { Users, Package, ShoppingCart, Banknote, Store } from 'lucide-react';
import { useSiteStore } from '@/stores/site.store';

interface AdminStats {
  users: number;
  brands: number;
  products: number;
  orders: number;
  revenue: number;
}

interface AnalyticsOverview {
  kpi: {
    revenue: number;
    revenueChange: number;
    orders: number;
    ordersChange: number;
    users: number;
    usersChange: number;
  };
  revenueSeries: Array<{ date: string; value: number }>;
  signupSeries: Array<{ date: string; value: number }>;
  ordersByBrand: Array<{ brandName: string; count: number }>;
  ordersByStatus: Record<string, number>;
}

export function AdminOverviewPage() {
  const siteName = useSiteStore((s) => s.siteName);
  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get<AdminStats>('/admin/stats'),
  });

  const { data: analytics } = useQuery({
    queryKey: ['admin-analytics-overview'],
    queryFn: () => api.get<AnalyticsOverview>('/admin/analytics/overview?period=30d'),
    retry: false,
  });

  const kpi = analytics?.kpi;

  // Generate mock sparkline data from revenue series or use fallback
  const revenueSparkData = analytics?.revenueSeries?.map((p) => p.value) ?? [];
  const revenueChartData = analytics?.revenueSeries?.map((p) => ({
    label: new Date(p.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    value: p.value,
  })) ?? [];

  const signupChartData = analytics?.signupSeries?.map((p) => ({
    label: new Date(p.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    value: p.value,
  })) ?? [];

  const brandData = analytics?.ordersByBrand?.map((b) => ({
    label: b.brandName,
    value: b.count,
  })) ?? [];

  const statusColors: Record<string, string> = {
    PENDING: '#f59e0b',
    PAID: '#3b82f6',
    PROCESSING: '#a3a3a3',
    SHIPPED: '#6366f1',
    DELIVERED: '#22c55e',
    CANCELLED: '#ef4444',
    REFUNDED: '#737373',
  };

  const statusLabels: Record<string, string> = {
    PENDING: 'Оформлен',
    PAID: 'Оплачен',
    PROCESSING: 'В обработке',
    SHIPPED: 'В пути',
    DELIVERED: 'Доставлен',
    CANCELLED: 'Отменён',
    REFUNDED: 'Возврат',
  };

  const donutData = analytics?.ordersByStatus
    ? Object.entries(analytics.ordersByStatus).map(([status, count]) => ({
        label: statusLabels[status] ?? status,
        value: count,
        color: statusColors[status] ?? '#737373',
      }))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Обзор платформы</h1>
        <p className="text-sm text-muted-foreground mt-1">Статистика и аналитика {siteName}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Выручка"
          value={formatPrice(kpi?.revenue ?? stats?.revenue ?? 0)}
          change={kpi?.revenueChange}
          icon={Banknote}
          sparkData={revenueSparkData}
        />
        <StatCard
          label="Заказы"
          value={kpi?.orders ?? stats?.orders ?? 0}
          change={kpi?.ordersChange}
          icon={ShoppingCart}
        />
        <StatCard
          label="Пользователи"
          value={kpi?.users ?? stats?.users ?? 0}
          change={kpi?.usersChange}
          icon={Users}
        />
        <StatCard
          label="Бренды"
          value={stats?.brands ?? 0}
          icon={Store}
        />
        <StatCard
          label="Товары"
          value={stats?.products ?? 0}
          icon={Package}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        {revenueChartData.length > 0 && (
          <AreaChartWidget
            data={revenueChartData}
            title="Выручка за 30 дней"
            formatValue={(v) => formatPrice(v)}
          />
        )}
        {signupChartData.length > 0 && (
          <BarChartWidget
            data={signupChartData}
            title="Регистрации"
          />
        )}
        {brandData.length > 0 && (
          <BarChartWidget
            data={brandData}
            title="Заказы по брендам"
            horizontal
            height={Math.max(200, brandData.length * 40)}
          />
        )}
        {donutData.length > 0 && (
          <DonutChartWidget
            data={donutData}
            title="Заказы по статусам"
          />
        )}
      </div>
    </div>
  );
}
