import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { ProductForm, type ProductFormData } from '@/components/dashboard/ProductForm';
import { Button } from '@/components/ui/button';
import { formatPrice, cn } from '@/lib/utils';
import { Plus, Pencil, Trash2, AlertTriangle, ArrowLeft, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Brand, Product } from '@/types';

export function BrandProductsPage() {
  const { brand } = useOutletContext<{ brand: Brand }>();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const { data: productsResp, isLoading } = useQuery({
    queryKey: ['products', 'brand', brand.id],
    queryFn: () => api.get<{ items: Product[]; total: number }>(`/products?brandId=${brand.id}&limit=100`),
  });

  const createProduct = useMutation({
    mutationFn: (data: ProductFormData) => api.post<Product>('/products', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', 'brand', brand.id] });
      queryClient.invalidateQueries({ queryKey: ['brand-stats', brand.id] });
      setMode('list');
      toast.success('Товар создан');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const updateProduct = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProductFormData> }) =>
      api.patch(`/products/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', 'brand', brand.id] });
      setEditingProduct(null);
      setMode('list');
      toast.success('Товар обновлён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const deleteProduct = useMutation({
    mutationFn: (id: string) => api.delete(`/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', 'brand', brand.id] });
      queryClient.invalidateQueries({ queryKey: ['brand-stats', brand.id] });
      toast.success('Товар удалён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  // Form mode
  if (mode === 'add' || editingProduct) {
    return (
      <div className="max-w-4xl">
        <Button variant="ghost" className="mb-4" onClick={() => { setMode('list'); setEditingProduct(null); }}>
          <ArrowLeft size={16} /> К списку товаров
        </Button>
        <ProductForm
          product={editingProduct ?? undefined}
          onSubmit={async (data) => {
            if (editingProduct) {
              await updateProduct.mutateAsync({ id: editingProduct.id, data });
            } else {
              await createProduct.mutateAsync(data);
            }
          }}
          onCancel={() => { setMode('list'); setEditingProduct(null); }}
        />
      </div>
    );
  }

  const products = productsResp?.items ?? [];
  const filtered = search
    ? products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    : products;

  const columns: Column<Product>[] = [
    {
      key: 'product',
      label: 'Товар',
      sortable: true,
      getValue: (p) => p.name,
      render: (p) => (
        <div className="flex items-center gap-3">
          {p.images?.[0] ? (
            <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
              <Package size={16} className="text-muted-foreground" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-medium truncate">{p.name}</p>
            <a
              href={`/product/${brand.slug}/${p.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              Открыть на сайте
            </a>
          </div>
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Цена',
      sortable: true,
      getValue: (p) => Number(p.price),
      render: (p) => (
        <div>
          <span className="font-medium">{formatPrice(Number(p.price))}</span>
          {p.comparePrice && Number(p.comparePrice) > Number(p.price) && (
            <span className="text-xs text-muted-foreground line-through ml-2">
              {formatPrice(Number(p.comparePrice))}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'stock',
      label: 'Остаток',
      sortable: true,
      getValue: (p) => p.stock,
      render: (p) => (
        <div className="flex items-center gap-2">
          <span className={cn('text-sm', p.stock < 5 && 'text-red-400 font-medium')}>{p.stock}</span>
          {p.stock < 5 && <AlertTriangle size={12} className="text-red-400" />}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Статус',
      render: (p) => (
        <div className="flex flex-col gap-1">
          {p.isLimited && <StatusBadge variant="warning">Limited</StatusBadge>}
          {p.isFeatured && <StatusBadge variant="info">Featured</StatusBadge>}
        </div>
      ),
    },
    {
      key: 'actions',
      label: '',
      className: 'w-24 text-right',
      render: (p) => (
        <div className="flex gap-1 justify-end" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => { setEditingProduct(p); setMode('edit'); }}
          >
            <Pencil size={14} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={() => {
              if (window.confirm('Удалить товар?')) deleteProduct.mutate(p.id);
            }}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ];

  if (!isLoading && products.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Товары</h1>
        <EmptyState
          icon={Package}
          title="Нет товаров"
          description="Добавьте первый товар, чтобы он появился в каталоге"
          action={{ label: 'Добавить товар', onClick: () => setMode('add') }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Товары</h1>
          <p className="text-sm text-muted-foreground mt-1">{products.length} товаров в каталоге</p>
        </div>
        <Button onClick={() => setMode('add')}>
          <Plus size={16} /> Добавить
        </Button>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyField="id"
        loading={isLoading}
        searchable
        searchPlaceholder="Поиск по названию…"
        onSearch={setSearch}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        bulkActions={
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs text-destructive hover:text-destructive"
            onClick={() => {
              if (window.confirm(`Удалить ${selectedIds.size} товаров?`)) {
                selectedIds.forEach((id) => deleteProduct.mutate(id));
                setSelectedIds(new Set());
              }
            }}
          >
            Удалить выбранные
          </Button>
        }
        emptyMessage="Товары не найдены"
        csvFilename="products.csv"
      />
    </div>
  );
}
