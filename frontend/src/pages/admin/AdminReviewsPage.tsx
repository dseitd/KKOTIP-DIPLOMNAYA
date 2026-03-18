import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { Button } from '@/components/ui/button';
import { Star, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface Review {
  id: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
  user?: { id: string; name: string; email: string };
  product?: { id: string; name: string; slug: string; images: string[] };
}

export function AdminReviewsPage() {
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | ''>('pending');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const queryClient = useQueryClient();

  const { data: reviews, isLoading } = useQuery({
    queryKey: ['admin-reviews', filter],
    queryFn: () =>
      api.get<{ items: Review[] }>(
        `/admin/reviews${filter ? `?status=${filter}` : ''}`,
      ),
    retry: false,
  });

  const approve = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/reviews/${id}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      toast.success('Отзыв одобрен');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const reject = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/reviews/${id}/reject`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      toast.success('Отзыв отклонён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const bulkAction = useMutation({
    mutationFn: ({ ids, action }: { ids: string[]; action: 'approve' | 'reject' }) =>
      api.patch('/admin/reviews/bulk', { ids, action }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      setSelectedIds(new Set());
      toast.success('Готово');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const renderStars = (rating: number) => (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={12} className={i < rating ? 'fill-amber-400 text-amber-400' : 'text-muted'} />
      ))}
    </div>
  );

  const columns: Column<Review>[] = [
    {
      key: 'product',
      label: 'Товар',
      render: (r) => (
        <div className="flex items-center gap-2">
          {r.product?.images?.[0] && (
            <img src={r.product.images[0]} alt="" className="w-8 h-8 rounded object-cover" />
          )}
          <span className="text-sm truncate max-w-[150px]">{r.product?.name ?? '—'}</span>
        </div>
      ),
    },
    {
      key: 'user',
      label: 'Автор',
      render: (r) => (
        <div className="min-w-0">
          <p className="text-sm truncate">{r.user?.name ?? '—'}</p>
          <p className="text-xs text-muted-foreground truncate">{r.user?.email}</p>
        </div>
      ),
    },
    {
      key: 'rating',
      label: 'Рейтинг',
      sortable: true,
      getValue: (r) => r.rating,
      render: (r) => renderStars(r.rating),
    },
    {
      key: 'comment',
      label: 'Комментарий',
      render: (r) => (
        <p className="text-sm text-muted-foreground line-clamp-2 max-w-[300px]">{r.comment || '—'}</p>
      ),
    },
    {
      key: 'date',
      label: 'Дата',
      sortable: true,
      getValue: (r) => r.createdAt,
      render: (r) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {new Date(r.createdAt).toLocaleDateString('ru-RU')}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      className: 'w-24',
      render: (r) => (
        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-emerald-500 hover:text-emerald-500"
            onClick={() => approve.mutate(r.id)}
            title="Одобрить"
          >
            <Check size={14} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive hover:text-destructive"
            onClick={() => reject.mutate(r.id)}
            title="Отклонить"
          >
            <X size={14} />
          </Button>
        </div>
      ),
    },
  ];

  const items = reviews?.items ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Отзывы</h1>
        <p className="text-sm text-muted-foreground mt-1">Модерация отзывов пользователей</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(['', 'pending', 'approved', 'rejected'] as const).map((f) => (
          <Button
            key={f || 'all'}
            variant={filter === f ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {f === '' ? 'Все' : f === 'pending' ? 'Ожидают' : f === 'approved' ? 'Одобрены' : 'Отклонены'}
          </Button>
        ))}
      </div>

      <DataTable
        data={items}
        columns={columns}
        keyField="id"
        loading={isLoading}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        bulkActions={
          <>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => bulkAction.mutate({ ids: Array.from(selectedIds), action: 'approve' })}
            >
              Одобрить
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs text-destructive hover:text-destructive"
              onClick={() => bulkAction.mutate({ ids: Array.from(selectedIds), action: 'reject' })}
            >
              Отклонить
            </Button>
          </>
        }
        emptyMessage={filter === 'pending' ? 'Нет отзывов на модерацию' : 'Отзывов не найдено'}
      />
    </div>
  );
}
