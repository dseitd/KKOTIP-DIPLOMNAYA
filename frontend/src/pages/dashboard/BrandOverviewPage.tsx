import { useQuery } from '@tanstack/react-query';
import { useOutletContext } from 'react-router';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { StatCard } from '@/components/dashboard/StatCard';
import { AreaChartWidget } from '@/components/charts/AreaChartWidget';
import { DonutChartWidget } from '@/components/charts/DonutChartWidget';
import { Package, ShoppingCart, Truck, Banknote } from 'lucide-react';
import type { Brand } from '@/types';

interface BrandStats {
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  totalProducts: number;
}

interface BrandAnalyticsOverview {
  kpi: {
    revenue: number;
    revenueChange: number;
    orders: number;
    ordersChange: number;
    avgOrderValue: number;
    avgOrderValueChange: number;
  };
  revenueSeries: Array<{ date: string; value: number }>;
  ordersByStatus: Record<string, number>;
}

export function BrandOverviewPage() {
  const { brand } = useOutletContext<{ brand: Brand }>();

  const { data: stats } = useQuery({
    queryKey: ['brand-stats', brand.id],
    queryFn: () => api.get<BrandStats>(`/brands/${brand.id}/stats`),
  });

  const { data: analytics } = useQuery({
    queryKey: ['brand-analytics-overview', brand.id],
    queryFn: () => api.get<BrandAnalyticsOverview>(`/brands/${brand.id}/analytics/overview?period=30d`),
    retry: false,
  });

  const kpi = analytics?.kpi;

  const revenueChartData = analytics?.revenueSeries?.map((p) => ({
    label: new Date(p.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    value: p.value,
  })) ?? [];

  const revenueSparkData = analytics?.revenueSeries?.map((p) => p.value) ?? [];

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
    ? Object.entries(analytics.ordersByStatus)
        .filter(([, count]) => count > 0)
        .map(([status, count]) => ({
          label: statusLabels[status] ?? status,
          value: count,
          color: statusColors[status] ?? '#737373',
        }))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Обзор</h1>
        <p className="text-sm text-muted-foreground mt-1">Сводка по {brand.name}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Выручка"
          value={formatPrice(kpi?.revenue ?? stats?.totalRevenue ?? 0)}
          change={kpi?.revenueChange}
          icon={Banknote}
          sparkData={revenueSparkData}
        />
        <StatCard
          label="Заказы"
          value={kpi?.orders ?? stats?.totalOrders ?? 0}
          change={kpi?.ordersChange}
          icon={ShoppingCart}
        />
        <StatCard
          label="Ожидают отправки"
          value={stats?.pendingOrders ?? 0}
          icon={Truck}
        />
        <StatCard
          label="Товаров"
          value={stats?.totalProducts ?? 0}
          icon={Package}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        {revenueChartData.length > 0 && (
          <AreaChartWidget
            data={revenueChartData}
            title="Выручка за 30 дней"
            formatValue={(v) => formatPrice(v)}
          />
        )}
        {donutData.length > 0 && (
          <DonutChartWidget
            data={donutData}
            title="Заказы по статусам"
          />
        )}
      </div>

      {/* Brand info card */}
      {brand.description && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold mb-2">О бренде</h3>
          <p className="text-sm text-muted-foreground">{brand.description}</p>
        </div>
      )}
    </div>
  );
}
