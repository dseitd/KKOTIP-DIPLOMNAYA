import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge, orderStatusVariant, orderStatusLabel } from '@/components/dashboard/StatusBadge';
import { SlideOver } from '@/components/dashboard/SlideOver';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Brand, OrderStatus } from '@/types';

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

const STATUS_OPTIONS: OrderStatus[] = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];

const ORDER_PIPELINE: { status: OrderStatus; label: string }[] = [
  { status: 'PENDING', label: 'Оформлен' },
  { status: 'PAID', label: 'Оплачен' },
  { status: 'PROCESSING', label: 'В обработке' },
  { status: 'SHIPPED', label: 'В пути' },
  { status: 'DELIVERED', label: 'Доставлен' },
];

export function BrandOrdersPage() {
  const { brand } = useOutletContext<{ brand: Brand }>();
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<BrandOrder | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const queryClient = useQueryClient();

  const { data: orders, isLoading } = useQuery({
    queryKey: ['brand-orders', brand.id, statusFilter],
    queryFn: () =>
      api.get<BrandOrder[]>(
        `/brands/${brand.id}/orders${statusFilter ? `?status=${statusFilter}` : ''}`,
      ),
  });

  const updateStatus = useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: OrderStatus }) =>
      api.patch(`/orders/${orderId}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand-orders', brand.id] });
      queryClient.invalidateQueries({ queryKey: ['brand-stats', brand.id] });
      toast.success('Статус обновлён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const columns: Column<BrandOrder>[] = [
    {
      key: 'id',
      label: 'Заказ',
      render: (o) => (
        <div>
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
      key: 'items',
      label: 'Товары',
      render: (o) => (
        <span className="text-sm text-muted-foreground">{o.items.length} поз.</span>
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
        <p className="text-sm text-muted-foreground mt-1">Управление заказами {brand.name}</p>
      </div>

      {/* Status filter */}
      <div className="flex gap-2 flex-wrap">
        <Button variant={statusFilter === '' ? 'default' : 'outline'} size="sm" onClick={() => setStatusFilter('')}>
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
        data={orders ?? []}
        columns={columns}
        keyField="id"
        loading={isLoading}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        emptyMessage="Нет заказов"
        onRowClick={setSelectedOrder}
        csvFilename="brand-orders.csv"
      />

      {/* Order Detail SlideOver */}
      <SlideOver
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Заказ #${selectedOrder.id.slice(0, 8)}` : ''}
        wide
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <StatusBadge variant={orderStatusVariant(selectedOrder.status)} dot>
                {orderStatusLabel(selectedOrder.status)}
              </StatusBadge>
              <span className="text-lg font-bold">{formatPrice(Number(selectedOrder.total))}</span>
            </div>

            {/* Pipeline */}
            <div className="flex flex-wrap gap-2 items-center">
              {ORDER_PIPELINE.map((step, i) => {
                const isActive = step.status === selectedOrder.status;
                const isPast = ORDER_PIPELINE.findIndex((s) => s.status === selectedOrder.status) > i;
                return (
                  <span key={step.status} className="flex items-center gap-1">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      isActive ? 'bg-foreground text-background' : isPast ? 'bg-muted text-foreground' : 'bg-muted/50 text-muted-foreground'
                    }`}>
                      {step.label}
                    </span>
                    {i < ORDER_PIPELINE.length - 1 && <ChevronRight size={12} className="text-muted-foreground" />}
                  </span>
                );
              })}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Клиент</h4>
              <p className="text-sm">{selectedOrder.user?.name ?? '—'}</p>
              <p className="text-sm text-muted-foreground">{selectedOrder.contactEmail}</p>
              {selectedOrder.contactPhone && <p className="text-sm text-muted-foreground">{selectedOrder.contactPhone}</p>}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Адрес</h4>
              <p className="text-sm">
                {(() => {
                  const a = selectedOrder.shippingAddress as { city?: string; street?: string; zip?: string };
                  return [a.city, a.street, a.zip].filter(Boolean).join(', ') || '—';
                })()}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Товары</h4>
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
        )}
      </SlideOver>
    </div>
  );
}
