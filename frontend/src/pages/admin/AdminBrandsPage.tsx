import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router';
import { api } from '@/lib/api';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { SlideOver } from '@/components/dashboard/SlideOver';
import { Button } from '@/components/ui/button';
import { ProgressiveImage } from '@/components/media/ProgressiveImage';
import { blurPlaceholderUrl, thumbUrl } from '@/lib/images';
import { formatPrice, cn } from '@/lib/utils';
import { CheckCircle, EyeOff, Eye, Trash2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Brand } from '@/types';

interface BrandProduct {
  id: string;
  name: string;
  slug: string;
  images: string[];
  price: number;
  stock: number;
  isActive: boolean;
  color?: string | null;
  colorName?: string | null;
}

export function AdminBrandsPage() {
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: brands, isLoading } = useQuery({
    queryKey: ['admin-brands'],
    queryFn: () => api.get<Brand[]>('/admin/brands'),
  });

  const { data: brandProducts, isLoading: productsLoading } = useQuery({
    queryKey: ['admin-brand-products', selectedBrandId],
    queryFn: () => api.get<BrandProduct[]>(`/admin/brands/${selectedBrandId}/products`),
    enabled: !!selectedBrandId,
  });

  const verify = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/brands/${id}/verify`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      toast.success('Бренд верифицирован');
    },
  });

  const toggleActive = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/brands/${id}/toggle-active`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      queryClient.invalidateQueries({ queryKey: ['brands'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['products'], exact: false });
      toast.success('Статус обновлён');
    },
  });

  const toggleProductActive = useMutation({
    mutationFn: (productId: string) => api.patch(`/admin/products/${productId}/toggle-active`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brand-products', selectedBrandId] });
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      queryClient.invalidateQueries({ queryKey: ['products'], exact: false });
      toast.success('Статус товара обновлён');
    },
  });

  const deleteProduct = useMutation({
    mutationFn: (productId: string) => api.delete(`/admin/products/${productId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brand-products', selectedBrandId] });
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      toast.success('Товар удалён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const removeBrand = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/brands/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      queryClient.invalidateQueries({ queryKey: ['admin-users'], exact: false });
      setSelectedBrandId(null);
      toast.success('Бренд удалён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const selectedBrand = brands?.find((b) => b.id === selectedBrandId);

  const columns: Column<Brand>[] = [
    {
      key: 'name',
      label: 'Бренд',
      sortable: true,
      getValue: (b) => b.name,
      render: (b) => (
        <div className="flex items-center gap-3">
          {b.logo ? (
            <img src={b.logo} alt="" className="w-9 h-9 rounded-lg object-contain border border-border/60 bg-muted" />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-xs font-bold uppercase">
              {b.name[0]}
            </div>
          )}
          <div className="min-w-0">
            <p className="font-medium truncate">{b.name}</p>
            <Link
              to={`/brand/${b.slug}`}
              target="_blank"
              className="text-xs text-primary hover:underline inline-flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              /{b.slug} <ExternalLink size={10} />
            </Link>
          </div>
        </div>
      ),
    },
    {
      key: 'products',
      label: 'Товары',
      sortable: true,
      getValue: (b) => b._count?.products ?? 0,
      render: (b) => <span className="text-sm">{b._count?.products ?? 0}</span>,
    },
    {
      key: 'verified',
      label: 'Статус',
      render: (b) => (
        <div className="flex flex-col gap-1">
          <StatusBadge variant={b.isVerified ? 'success' : 'warning'} dot>
            {b.isVerified ? 'Верифицирован' : 'Не верифицирован'}
          </StatusBadge>
          {b.isActive === false && (
            <StatusBadge variant="muted">Скрыт</StatusBadge>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      label: '',
      className: 'text-right w-40',
      render: (b) => (
        <div className="flex items-center gap-1 justify-end" onClick={(e) => e.stopPropagation()}>
          {!b.isVerified && (
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Верифицировать" onClick={() => verify.mutate(b.id)}>
              <CheckCircle size={14} />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            title={b.isActive === false ? 'Показать' : 'Скрыть'}
            onClick={() => toggleActive.mutate(b.id)}
          >
            {b.isActive === false ? <Eye size={14} /> : <EyeOff size={14} />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            title="Удалить бренд"
            onClick={() => {
              if (window.confirm('Удалить бренд? Владелец потеряет статус владельца.')) {
                removeBrand.mutate(b.id);
              }
            }}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Бренды</h1>
        <p className="text-sm text-muted-foreground mt-1">Верификация, модерация и управление брендами</p>
      </div>

      <DataTable
        data={brands ?? []}
        columns={columns}
        keyField="id"
        loading={isLoading}
        emptyMessage="Нет брендов"
        onRowClick={(b) => setSelectedBrandId(b.id)}
      />

      {/* Brand Products SlideOver */}
      <SlideOver
        open={!!selectedBrandId}
        onClose={() => setSelectedBrandId(null)}
        title={selectedBrand ? `${selectedBrand.name} — Товары` : 'Товары'}
        wide
      >
        {productsLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        ) : !brandProducts?.length ? (
          <p className="text-sm text-muted-foreground py-8 text-center">Товаров нет</p>
        ) : (
          <div className="space-y-2">
            {brandProducts.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-muted/10 px-3 py-2"
              >
                <div className="h-10 w-10 rounded-lg overflow-hidden bg-muted shrink-0 border border-border/60">
                  <ProgressiveImage
                    src={thumbUrl(p.images?.[0], { w: 96, q: 55 })}
                    placeholderSrc={blurPlaceholderUrl(p.images?.[0])}
                    fallbackSrc={p.images?.[0]}
                    alt={p.name}
                    className="h-full w-full"
                    imgClassName="object-cover"
                    loading="lazy"
                    fetchPriority="low"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={cn('text-sm font-medium truncate', !p.isActive && 'text-muted-foreground')}>
                    {p.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {formatPrice(Number(p.price))} · {p.stock} шт.
                    {(p.colorName || p.color) ? ` · ${p.colorName || p.color}` : ''}
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => toggleProductActive.mutate(p.id)}
                    title={p.isActive ? 'Скрыть' : 'Показать'}
                  >
                    {p.isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => {
                      if (window.confirm('Удалить товар?')) deleteProduct.mutate(p.id);
                    }}
                    title="Удалить"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SlideOver>
    </div>
  );
}
