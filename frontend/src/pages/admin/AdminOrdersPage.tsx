import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge, orderStatusVariant, orderStatusLabel } from '@/components/dashboard/StatusBadge';
import { SlideOver } from '@/components/dashboard/SlideOver';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';
import type { OrderStatus } from '@/types';

interface AdminOrder {
  id: string;
  status: OrderStatus;
  total: number;
  contactEmail: string;
  contactPhone?: string;
  shippingAddress: Record<string, unknown>;
  createdAt: string;
  user?: { id: string; email: string; name: string };
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    size?: string;
    color?: string;
    product: { id: string; name: string; slug: string; images: string[]; price: number; brand?: { name: string } };
  }>;
}

const STATUS_OPTIONS: OrderStatus[] = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];

interface PaginatedOrders<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
}

export function AdminOrdersPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const queryClient = useQueryClient();

  const { data: orders, isLoading } = useQuery({
    queryKey: ['admin-orders', statusFilter],
    queryFn: () =>
      api.get<PaginatedOrders<AdminOrder>>(
        `/orders/admin/list${statusFilter ? `?status=${statusFilter}` : ''}`,
      ),
    retry: false,
  });

  const updateStatus = useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: OrderStatus }) =>
      api.patch(`/orders/${orderId}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Статус обновлён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const columns: Column<AdminOrder>[] = [
    {
      key: 'id',
      label: 'Заказ',
      render: (o) => (
        <div className="min-w-0">
          <p className="font-mono text-xs font-medium">#{o.id.slice(0, 8)}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(o.createdAt).toLocaleDateString('ru-RU')}
          </p>
        </div>
      ),
    },
    {
      key: 'customer',
      label: 'Клиент',
      render: (o) => (
        <div className="min-w-0">
          <p className="text-sm truncate">{o.user?.name ?? '—'}</p>
          <p className="text-xs text-muted-foreground truncate">{o.contactEmail}</p>
        </div>
      ),
    },
    {
      key: 'total',
      label: 'Сумма',
      sortable: true,
      getValue: (o) => Number(o.total),
      render: (o) => <span className="font-medium">{formatPrice(Number(o.total))}</span>,
    },
    {
      key: 'items',
      label: 'Товары',
      render: (o) => <span className="text-sm text-muted-foreground">{o.items.length} поз.</span>,
    },
    {
      key: 'status',
      label: 'Статус',
      render: (o) => (
        <div onClick={(e) => e.stopPropagation()}>
          <select
            value={o.status}
            onChange={(e) => updateStatus.mutate({ orderId: o.id, status: e.target.value as OrderStatus })}
            className="h-8 rounded-md border border-border bg-background px-2 text-xs"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{orderStatusLabel(s)}</option>
            ))}
          </select>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Заказы</h1>
        <p className="text-sm text-muted-foreground mt-1">Все заказы платформы</p>
      </div>

      {/* Status filter */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={statusFilter === '' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setStatusFilter('')}
        >
          Все
        </Button>
        {STATUS_OPTIONS.map((s) => (
          <Button
            key={s}
            variant={statusFilter === s ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter(s)}
          >
            {orderStatusLabel(s)}
          </Button>
        ))}
      </div>

      <DataTable
        data={orders?.items ?? []}
        columns={columns}
        keyField="id"
        loading={isLoading}
        emptyMessage="Нет заказов"
        onRowClick={setSelectedOrder}
        csvFilename="orders.csv"
        page={orders?.page}
        totalPages={orders?.totalPages}
        total={orders?.total}
      />

      {/* Order Detail */}
      <SlideOver
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Заказ #${selectedOrder.id.slice(0, 8)}` : ''}
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <StatusBadge variant={orderStatusVariant(selectedOrder.status)} dot>
                {orderStatusLabel(selectedOrder.status)}
              </StatusBadge>
              <span className="text-lg font-bold">{formatPrice(Number(selectedOrder.total))}</span>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Клиент</h4>
              <p className="text-sm">{selectedOrder.user?.name ?? '—'}</p>
              <p className="text-sm text-muted-foreground">{selectedOrder.contactEmail}</p>
              {selectedOrder.contactPhone && (
                <p className="text-sm text-muted-foreground">{selectedOrder.contactPhone}</p>
              )}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Адрес доставки</h4>
              <p className="text-sm">
                {(() => {
                  const a = selectedOrder.shippingAddress as { city?: string; street?: string; zip?: string; state?: string };
                  return [a.city, a.street, a.state, a.zip].filter(Boolean).join(', ') || '—';
                })()}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Товары</h4>
              <div className="space-y-2">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 rounded-lg border border-border p-2">
                    {item.product.images?.[0] && (
                      <img src={item.product.images[0]} alt="" className="w-10 h-10 rounded object-cover" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{item.product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.size && `${item.size} · `}{item.color && `${item.color} · `}{item.quantity} шт.
                      </p>
                    </div>
                    <span className="text-sm font-medium">{formatPrice(Number(item.price) * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Создан: {new Date(selectedOrder.createdAt).toLocaleString('ru-RU')}
              </p>
            </div>
          </div>
        )}
      </SlideOver>
    </div>
  );
}
