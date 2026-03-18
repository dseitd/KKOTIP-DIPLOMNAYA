import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { AreaChartWidget } from '@/components/charts/AreaChartWidget';
import { BarChartWidget } from '@/components/charts/BarChartWidget';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { Button } from '@/components/ui/button';
import type { Brand } from '@/types';

type Period = '7d' | '30d' | '90d' | '1y';

interface SalesDataPoint {
  date: string;
  revenue: number;
  orders: number;
}

interface ProductPerformance {
  productId: string;
  name: string;
  totalSold: number;
  totalRevenue: number;
  stock: number;
}

interface CustomerInsights {
  repeatRate: number;
  cartAbandonment: number;
  topCities: Array<{ city: string; orderCount: number }>;
}

export function BrandAnalyticsPage() {
  const { brand } = useOutletContext<{ brand: Brand }>();
  const [period, setPeriod] = useState<Period>('30d');

  const { data: salesData } = useQuery({
    queryKey: ['brand-analytics-sales', brand.id, period],
    queryFn: () => api.get<SalesDataPoint[]>(`/brands/${brand.id}/analytics/sales?period=${period}&groupBy=day`),
    retry: false,
  });

  const { data: productPerf } = useQuery({
    queryKey: ['brand-analytics-products', brand.id, period],
    queryFn: () => api.get<ProductPerformance[]>(`/brands/${brand.id}/analytics/products?sortBy=revenue&period=${period}`),
    retry: false,
  });

  const { data: customers } = useQuery({
    queryKey: ['brand-analytics-customers', brand.id, period],
    queryFn: () => api.get<CustomerInsights>(`/brands/${brand.id}/analytics/customers?period=${period}`),
    retry: false,
  });

  const revenueChartData = salesData?.map((p) => ({
    label: new Date(p.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    value: p.revenue,
  })) ?? [];

  const ordersChartData = salesData?.map((p) => ({
    label: new Date(p.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    value: p.orders,
  })) ?? [];

  const topProductsData = (productPerf ?? []).slice(0, 10).map((p) => ({
    label: p.name.length > 20 ? p.name.slice(0, 20) + '…' : p.name,
    value: p.totalRevenue,
  }));

  const cityData = (customers?.topCities ?? []).slice(0, 10).map((c) => ({
    label: c.city,
    value: c.orderCount,
  }));

  const productColumns: Column<ProductPerformance>[] = [
    {
      key: 'name',
      label: 'Товар',
      sortable: true,
      getValue: (p) => p.name,
      render: (p) => <span className="text-sm font-medium truncate max-w-[200px] block">{p.name}</span>,
    },
    {
      key: 'sold',
      label: 'Продано',
      sortable: true,
      getValue: (p) => p.totalSold,
      render: (p) => <span className="text-sm">{p.totalSold}</span>,
    },
    {
      key: 'revenue',
      label: 'Выручка',
      sortable: true,
      getValue: (p) => p.totalRevenue,
      render: (p) => <span className="text-sm font-medium">{formatPrice(p.totalRevenue)}</span>,
    },
    {
      key: 'stock',
      label: 'Остаток',
      sortable: true,
      getValue: (p) => p.stock,
      render: (p) => <span className="text-sm text-muted-foreground">{p.stock}</span>,
    },
  ];

  const periods: { value: Period; label: string }[] = [
    { value: '7d', label: '7 дней' },
    { value: '30d', label: '30 дней' },
    { value: '90d', label: '90 дней' },
    { value: '1y', label: 'Год' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Аналитика</h1>
          <p className="text-sm text-muted-foreground mt-1">Детальная статистика {brand.name}</p>
        </div>
        <div className="flex gap-1">
          {periods.map((p) => (
            <Button
              key={p.value}
              variant={period === p.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPeriod(p.value)}
            >
              {p.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Customer KPIs */}
      {customers && (
        <div className="grid gap-4 grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Повторные покупки</p>
            <p className="text-2xl font-bold">{(customers.repeatRate * 100).toFixed(1)}%</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Брошенные корзины</p>
            <p className="text-2xl font-bold">{(customers.cartAbandonment * 100).toFixed(1)}%</p>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        {revenueChartData.length > 0 && (
          <AreaChartWidget
            data={revenueChartData}
            title="Выручка"
            formatValue={(v) => formatPrice(v)}
          />
        )}
        {ordersChartData.length > 0 && (
          <BarChartWidget
            data={ordersChartData}
            title="Заказы"
          />
        )}
      </div>

      {topProductsData.length > 0 && (
        <BarChartWidget
          data={topProductsData}
          title="Топ товаров по выручке"
          horizontal
          height={Math.max(200, topProductsData.length * 40)}
          formatValue={(v) => formatPrice(v)}
        />
      )}

      {cityData.length > 0 && (
        <BarChartWidget
          data={cityData}
          title="География заказов"
          horizontal
          height={Math.max(200, cityData.length * 40)}
        />
      )}

      {/* Product Performance Table */}
      {(productPerf ?? []).length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">Эффективность товаров</h2>
          <DataTable
            data={productPerf ?? []}
            columns={productColumns}
            keyField="productId"
            emptyMessage="Нет данных"
          />
        </div>
      )}
    </div>
  );
}
