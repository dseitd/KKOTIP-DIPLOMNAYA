import { useOutletContext } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { Users } from 'lucide-react';
import type { Brand } from '@/types';

interface CartInsightItem {
  id: string;
  quantity: number;
  size: string;
  color: string;
  product: { id: string; name: string; slug: string; images: string[]; price: number };
  user: { id: string; email: string; name: string };
  updatedAt: string;
}

export function BrandCustomersPage() {
  const { brand } = useOutletContext<{ brand: Brand }>();

  const { data: cartInsights, isLoading } = useQuery({
    queryKey: ['brand-cart-insights', brand.id],
    queryFn: () => api.get<CartInsightItem[]>(`/brands/${brand.id}/cart-insights`),
  });

  const columns: Column<CartInsightItem>[] = [
    {
      key: 'customer',
      label: 'Клиент',
      render: (item) => (
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{item.user.name || 'Без имени'}</p>
          <p className="text-xs text-muted-foreground truncate">{item.user.email}</p>
        </div>
      ),
    },
    {
      key: 'product',
      label: 'Товар',
      render: (item) => (
        <div className="flex items-center gap-2">
          {item.product.images?.[0] && (
            <img src={item.product.images[0]} alt="" className="w-8 h-8 rounded object-cover" />
          )}
          <span className="text-sm truncate max-w-[200px]">{item.product.name}</span>
        </div>
      ),
    },
    {
      key: 'details',
      label: 'Детали',
      render: (item) => (
        <span className="text-sm text-muted-foreground">
          {item.quantity} шт.{item.size ? ` · ${item.size}` : ''}{item.color ? ` · ${item.color}` : ''}
        </span>
      ),
    },
    {
      key: 'updated',
      label: 'Обновлено',
      sortable: true,
      getValue: (item) => item.updatedAt,
      render: (item) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {new Date(item.updatedAt).toLocaleString('ru-RU')}
        </span>
      ),
    },
  ];

  const items = cartInsights ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Клиенты</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Пользователи с товарами {brand.name} в корзине
        </p>
      </div>

      {!isLoading && items.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Пока никто не добавил ваши товары"
          description="Когда пользователи добавят товары в корзину, они появятся здесь"
        />
      ) : (
        <DataTable
          data={items}
          columns={columns}
          keyField="id"
          loading={isLoading}
          emptyMessage="Нет данных"
        />
      )}
    </div>
  );
}
