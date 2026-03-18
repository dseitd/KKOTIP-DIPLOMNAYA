import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { formatPrice } from '@/lib/utils';
import { Plus, Tag, Pencil, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Brand } from '@/types';

interface DiscountCode {
  id: string;
  code: string;
  type: 'PERCENTAGE' | 'FIXED';
  value: number;
  minOrderAmount?: number;
  maxUses?: number;
  usedCount: number;
  isActive: boolean;
  expiresAt?: string;
  createdAt: string;
}

interface DiscountFormData {
  code: string;
  type: 'PERCENTAGE' | 'FIXED';
  value: number;
  minOrderAmount?: number;
  maxUses?: number;
  expiresAt?: string;
}

export function BrandMarketingPage() {
  const { brand } = useOutletContext<{ brand: Brand }>();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [form, setForm] = useState<DiscountFormData>({
    code: '',
    type: 'PERCENTAGE',
    value: 10,
  });

  const { data: discounts, isLoading } = useQuery({
    queryKey: ['brand-discounts', brand.id],
    queryFn: () => api.get<DiscountCode[]>(`/brands/${brand.id}/discounts`),
    retry: false,
  });

  const createDiscount = useMutation({
    mutationFn: (data: DiscountFormData) => api.post(`/brands/${brand.id}/discounts`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand-discounts', brand.id] });
      setShowForm(false);
      resetForm();
      toast.success('Промокод создан');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const updateDiscount = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<DiscountFormData & { isActive: boolean }> }) =>
      api.patch(`/brands/${brand.id}/discounts/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand-discounts', brand.id] });
      setEditingId(null);
      setShowForm(false);
      resetForm();
      toast.success('Промокод обновлён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const deleteDiscount = useMutation({
    mutationFn: (id: string) => api.delete(`/brands/${brand.id}/discounts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand-discounts', brand.id] });
      toast.success('Промокод удалён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const resetForm = () => {
    setForm({ code: '', type: 'PERCENTAGE', value: 10 });
    setEditingId(null);
  };

  const openEdit = (d: DiscountCode) => {
    setForm({
      code: d.code,
      type: d.type,
      value: d.value,
      minOrderAmount: d.minOrderAmount ?? undefined,
      maxUses: d.maxUses ?? undefined,
      expiresAt: d.expiresAt ? d.expiresAt.slice(0, 10) : undefined,
    });
    setEditingId(d.id);
    setShowForm(true);
  };

  const handleSubmit = () => {
    if (!form.code.trim()) {
      toast.error('Введите код');
      return;
    }
    if (editingId) {
      updateDiscount.mutate({ id: editingId, data: form });
    } else {
      createDiscount.mutate(form);
    }
  };

  const columns: Column<DiscountCode>[] = [
    {
      key: 'code',
      label: 'Код',
      render: (d) => (
        <span className="font-mono text-sm font-bold tracking-wider">{d.code}</span>
      ),
    },
    {
      key: 'discount',
      label: 'Скидка',
      render: (d) => (
        <span className="text-sm font-medium">
          {d.type === 'PERCENTAGE' ? `${d.value}%` : formatPrice(d.value)}
        </span>
      ),
    },
    {
      key: 'usage',
      label: 'Использований',
      sortable: true,
      getValue: (d) => d.usedCount,
      render: (d) => (
        <span className="text-sm text-muted-foreground">
          {d.usedCount}{d.maxUses ? ` / ${d.maxUses}` : ''}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Статус',
      render: (d) => {
        const expired = d.expiresAt && new Date(d.expiresAt) < new Date();
        if (expired) return <StatusBadge variant="muted">Истёк</StatusBadge>;
        if (!d.isActive) return <StatusBadge variant="danger">Выключен</StatusBadge>;
        return <StatusBadge variant="success" dot>Активен</StatusBadge>;
      },
    },
    {
      key: 'expires',
      label: 'Срок',
      render: (d) => (
        <span className="text-xs text-muted-foreground">
          {d.expiresAt ? new Date(d.expiresAt).toLocaleDateString('ru-RU') : 'Бессрочный'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      className: 'w-24',
      render: (d) => (
        <div className="flex gap-1 justify-end" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(d)}>
            <Pencil size={14} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={() => {
              if (window.confirm('Удалить промокод?')) deleteDiscount.mutate(d.id);
            }}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ];

  const items = discounts ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Маркетинг</h1>
          <p className="text-sm text-muted-foreground mt-1">Промокоды и акции {brand.name}</p>
        </div>
        <Button onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus size={16} /> Создать промокод
        </Button>
      </div>

      {/* Discount Form */}
      {showForm && (
        <Card className="max-w-xl">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">{editingId ? 'Редактирование' : 'Новый промокод'}</CardTitle>
            <button onClick={() => { setShowForm(false); resetForm(); }} className="p-1 rounded hover:bg-muted">
              <X size={16} />
            </button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Код</label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="SUMMER20"
                  className="font-mono uppercase"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Тип</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as 'PERCENTAGE' | 'FIXED' })}
                  className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                >
                  <option value="PERCENTAGE">Процент (%)</option>
                  <option value="FIXED">Фиксированная (₽)</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Значение {form.type === 'PERCENTAGE' ? '(%)' : '(₽)'}
                </label>
                <Input
                  type="number"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
                  min={0}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Мин. сумма заказа (₽)</label>
                <Input
                  type="number"
                  value={form.minOrderAmount ?? ''}
                  onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="Нет"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Макс. использований</label>
                <Input
                  type="number"
                  value={form.maxUses ?? ''}
                  onChange={(e) => setForm({ ...form, maxUses: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="Без лимита"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Дата окончания</label>
                <Input
                  type="date"
                  value={form.expiresAt ?? ''}
                  onChange={(e) => setForm({ ...form, expiresAt: e.target.value || undefined })}
                />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={handleSubmit} disabled={createDiscount.isPending || updateDiscount.isPending}>
                {editingId ? 'Сохранить' : 'Создать'}
              </Button>
              <Button variant="outline" onClick={() => { setShowForm(false); resetForm(); }}>
                Отмена
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!isLoading && items.length === 0 && !showForm ? (
        <EmptyState
          icon={Tag}
          title="Нет промокодов"
          description="Создайте промокод, чтобы привлечь покупателей"
          action={{ label: 'Создать промокод', onClick: () => setShowForm(true) }}
        />
      ) : items.length > 0 ? (
        <DataTable
          data={items}
          columns={columns}
          keyField="id"
          loading={isLoading}
          emptyMessage="Нет промокодов"
        />
      ) : null}
    </div>
  );
}
