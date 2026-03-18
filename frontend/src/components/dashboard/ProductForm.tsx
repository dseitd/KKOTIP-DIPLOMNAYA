import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Plus, Upload, Loader2, ChevronDown, ChevronUp, Ruler } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';
import { getColorOptions, PRODUCT_CATEGORIES } from '@/lib/colors';
import toast from 'react-hot-toast';
import type { Product } from '@/types';

interface SizeChartData {
  headers: string[];
  rows: Array<{ size: string; values: string[] }>;
}

interface ProductFormProps {
  product?: Product;
  onSubmit: (data: ProductFormData) => Promise<void>;
  onCancel: () => void;
}

export interface ProductFormData {
  name: string;
  description?: string;
  brandDescription?: string;
  price: number;
  comparePrice?: number;
  images: string[];
  videos: string[];
  sizes: string[];
  color?: string;
  colorName?: string;
  variantGroupId?: string;
  category?: string;
  tags: string[];
  stock: number;
  sizeStocks?: Record<string, number>;
  totalEdition?: number;
  isLimited: boolean;
  sizeChartData?: SizeChartData | null;
}

export function ProductForm({ product, onSubmit, onCancel }: ProductFormProps) {
  const [formData, setFormData] = useState<ProductFormData>({
    name: product?.name ?? '',
    description: product?.description ?? '',
    brandDescription: product?.brandDescription ?? '',
    price: product ? Number(product.price) : 0,
    comparePrice: product?.comparePrice ? Number(product.comparePrice) : undefined,
    images: product?.images ?? [],
    videos: product?.videos ?? [],
    sizes: product?.sizes ?? [],
    color: product?.color ?? undefined,
    colorName: product?.colorName ?? undefined,
    variantGroupId: product?.variantGroupId ?? undefined,
    category: product?.category ?? '',
    tags: product?.tags ?? [],
    stock: product?.stock ?? 0,
    sizeStocks: (product as Product | undefined)?.sizeStocks ?? {},
    totalEdition: product?.totalEdition ?? undefined,
    isLimited: product?.isLimited ?? false,
    sizeChartData: product?.sizeChartData ?? null,
  });

  const [newSize, setNewSize] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newVideo, setNewVideo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [colorOptions, setColorOptions] = useState(getColorOptions());
  const [sizeChartOpen, setSizeChartOpen] = useState(!!product?.sizeChartData);
  const [newColHeader, setNewColHeader] = useState('');
  const [newRowSize, setNewRowSize] = useState('');

  // Обновляем палитру цветов при изменении категории
  useEffect(() => {
    setColorOptions(getColorOptions(formData.category));
  }, [formData.category]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const cleaned: ProductFormData = {
        ...formData,
        // keep arrays clean
        images: (formData.images ?? []).filter(Boolean),
        videos: (formData.videos ?? []).filter(Boolean),
        sizes: (formData.sizes ?? []).filter(Boolean),
        tags: (formData.tags ?? []).filter(Boolean),
        // optional strings
        description: formData.description?.trim() || undefined,
        brandDescription: formData.brandDescription?.trim() || undefined,
        category: formData.category?.trim() || undefined,
        variantGroupId: formData.variantGroupId?.trim() || undefined,
        color: formData.color?.trim() || undefined,
        colorName: formData.colorName?.trim() || undefined,
        // avoid sending null/empty size chart (backend can treat missing as default)
        sizeChartData:
          formData.sizeChartData &&
          formData.sizeChartData.headers?.length > 0 &&
          formData.sizeChartData.rows?.length > 0
            ? formData.sizeChartData
            : undefined,
        // size stocks: send only when sizes exist
        sizeStocks:
          formData.sizes?.length && formData.sizeStocks
            ? Object.fromEntries(
                Object.entries(formData.sizeStocks).filter(([k]) => formData.sizes.includes(k)),
              )
            : undefined,
      };

      await onSubmit(cleaned);
    } finally {
      setIsSubmitting(false);
    }
  };

  const addItem = (field: 'sizes' | 'tags' | 'images' | 'videos', value: string, setter: (v: string) => void) => {
    if (value.trim()) {
      setFormData((prev) => ({
        ...prev,
        [field]: [...prev[field], value.trim()],
      }));
      setter('');
    }
  };

  const removeItem = (field: 'sizes' | 'tags' | 'images' | 'videos', index: number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const handleFileUpload = async (file: File, type: 'image' | 'video') => {
    setIsUploading(true);
    try {
      const endpoint = type === 'image' ? '/upload/image' : '/upload/video';
      const result = await api.upload<{ url: string }>(endpoint, file);
      
      if (type === 'image') {
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, result.url],
        }));
        toast.success('Изображение загружено');
      } else {
        setFormData((prev) => ({
          ...prev,
          videos: [...prev.videos, result.url],
        }));
        toast.success('Видео загружено');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message ?? 'Ошибка загрузки файла');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto"
    >
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-1">
              {product ? 'Редактировать товар' : 'Создать товар'}
            </h2>
            <p className="text-sm text-muted-foreground">
              Заполните информацию о товаре
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Название *</label>
              <Input
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Oversized Hoodie"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Описание</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Подробное описание товара..."
                className="w-full min-h-[100px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">От бренда</label>
              <p className="text-xs text-muted-foreground mb-1.5">
                Философия, история, душа продукта — что вы вкладываете в этот товар
              </p>
              <textarea
                value={formData.brandDescription ?? ''}
                onChange={(e) => setFormData({ ...formData, brandDescription: e.target.value })}
                placeholder="Почему этот товар особенный для вас? О чём он для тех, кто его носит?"
                className="w-full min-h-[100px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Цена (₽) *</label>
                <Input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Старая цена (₽)</label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.comparePrice ?? ''}
                  onChange={(e) => setFormData({ ...formData, comparePrice: e.target.value ? parseFloat(e.target.value) : undefined })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Остаток (сумма) *</label>
                <Input
                  required
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  Если заполнены остатки по размерам ниже — сумма посчитается автоматически при сохранении.
                </p>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Категория</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value, color: undefined, colorName: undefined })}
                  className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="">Выберите категорию</option>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Size stocks */}
            {formData.sizes.length > 0 && (
              <div className="rounded-xl border border-border p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium">Остатки по размерам</p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      // default: put total stock into first size if nothing set
                      const current = formData.sizeStocks ?? {};
                      if (Object.keys(current).length > 0) return;
                      const first = formData.sizes[0];
                      if (!first) return;
                      setFormData((p) => ({
                        ...p,
                        sizeStocks: { [first]: Math.max(0, Math.floor(p.stock || 0)) },
                      }));
                    }}
                  >
                    Заполнить
                  </Button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {formData.sizes.map((s) => (
                    <div key={s} className="flex items-center gap-2">
                      <span className="w-10 text-xs font-semibold text-muted-foreground">{s}</span>
                      <Input
                        type="number"
                        min="0"
                        value={String(formData.sizeStocks?.[s] ?? '')}
                        placeholder="0"
                        onChange={(e) => {
                          const v = e.target.value;
                          setFormData((p) => ({
                            ...p,
                            sizeStocks: {
                              ...(p.sizeStocks ?? {}),
                              [s]: v === '' ? 0 : Math.max(0, Math.floor(Number(v) || 0)),
                            },
                          }));
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="text-sm font-medium mb-1.5 flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isLimited}
                  onChange={(e) => setFormData({ ...formData, isLimited: e.target.checked })}
                  className="h-4 w-4 rounded border border-border bg-background text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50"
                />
                Лимитированный тираж
              </label>
              {formData.isLimited && (
                <Input
                  type="number"
                  min="0"
                  placeholder="Количество в тираже"
                  value={formData.totalEdition ?? ''}
                  onChange={(e) => setFormData({ ...formData, totalEdition: e.target.value ? parseInt(e.target.value) : undefined })}
                  className="mt-2"
                />
              )}
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Изображения</label>
              <p className="text-xs text-muted-foreground mb-2">
                Рекомендуемое соотношение сторон: 3:4 (вертикальное). Например: 1500×2000px
              </p>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    placeholder="URL изображения"
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('images', newImage, setNewImage))}
                  />
                  <Button type="button" size="sm" onClick={() => addItem('images', newImage, setNewImage)}>
                    <Plus size={16} />
                  </Button>
                </div>
                <div className="flex gap-2">
                  <label className="flex-1 cursor-pointer">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, 'image');
                        e.target.value = ''; // Reset input
                      }}
                      disabled={isUploading}
                    />
                    <div className={`flex items-center justify-center gap-2 h-9 px-4 rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground text-sm font-medium transition-colors ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      {isUploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                      Загрузить изображение
                    </div>
                  </label>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.images.map((img, i) => (
                  <div key={i} className="relative group">
                    <img src={img} alt="" className="h-20 w-20 rounded-lg object-cover border border-border" />
                    <button
                      type="button"
                      onClick={() => removeItem('images', i)}
                      className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Видео</label>
              <p className="text-xs text-muted-foreground mb-2">
                Рекомендуемое соотношение сторон: 3:4 (вертикальное). Например: 1080×1440px
              </p>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    placeholder="URL видео"
                    value={newVideo}
                    onChange={(e) => setNewVideo(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('videos', newVideo, setNewVideo))}
                  />
                  <Button type="button" size="sm" onClick={() => addItem('videos', newVideo, setNewVideo)}>
                    <Plus size={16} />
                  </Button>
                </div>
                <div className="flex gap-2">
                  <label className="flex-1 cursor-pointer">
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, 'video');
                        e.target.value = ''; // Reset input
                      }}
                      disabled={isUploading}
                    />
                    <div className={`flex items-center justify-center gap-2 h-9 px-4 rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground text-sm font-medium transition-colors ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      {isUploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                      Загрузить видео
                    </div>
                  </label>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.videos.map((vid, i) => (
                  <div key={i} className="relative group">
                    <video src={vid} className="h-20 w-20 rounded-lg object-cover border border-border" muted />
                    <button
                      type="button"
                      onClick={() => removeItem('videos', i)}
                      className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Размеры</label>
              <div className="flex gap-2 mb-2">
                <Input
                  placeholder="XS, S, M, L, XL"
                  value={newSize}
                  onChange={(e) => setNewSize(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('sizes', newSize, setNewSize))}
                />
                <Button type="button" size="sm" onClick={() => addItem('sizes', newSize, setNewSize)}>
                  <Plus size={16} />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.sizes.map((size, i) => (
                  <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-muted text-sm">
                    {size}
                    <button type="button" onClick={() => removeItem('sizes', i)}>
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Цвет товара</label>
              <p className="text-xs text-muted-foreground mb-3">
                {formData.category 
                  ? `Палитра для категории "${formData.category}"`
                  : 'Выберите категорию для отображения специфичной палитры'}
              </p>
              <div className="grid grid-cols-8 gap-2">
                {colorOptions.map((colorOption) => {
                  const isSelected = formData.color === colorOption.hex;
                  const isGradient = colorOption.hex.startsWith('linear-gradient');
                  
                  return (
                    <button
                      key={colorOption.key}
                      type="button"
                      onClick={() => setFormData({ 
                        ...formData, 
                        color: colorOption.hex,
                        colorName: colorOption.name 
                      })}
                      className={`relative h-12 w-12 rounded-lg border-2 transition-all ${
                        isSelected 
                          ? 'border-primary ring-2 ring-primary/30 scale-110' 
                          : 'border-border hover:border-primary/50'
                      }`}
                      title={colorOption.name}
                    >
                      <div 
                        className="w-full h-full rounded-md"
                        style={{ 
                          background: isGradient ? colorOption.hex : colorOption.hex,
                          border: colorOption.hex === '#FFFFFF' || colorOption.hex === '#F5F5F5' || colorOption.hex === '#F0F0F0' 
                            ? '1px solid #e5e5e5' 
                            : 'none'
                        }}
                      />
                      {isSelected && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-white drop-shadow-lg">
                            <path d="M20 6L9 17l-5-5"/>
                          </svg>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              {formData.color && formData.colorName && (
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Выбран:</span>
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-5 h-5 rounded border border-border"
                      style={{ background: formData.color }}
                    />
                    <span className="font-medium">{formData.colorName}</span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Теги</label>
              <div className="flex gap-2 mb-2">
                <Input
                  placeholder="streetwear, limited, merch"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('tags', newTag, setNewTag))}
                />
                <Button type="button" size="sm" onClick={() => addItem('tags', newTag, setNewTag)}>
                  <Plus size={16} />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag, i) => (
                  <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-muted text-sm">
                    #{tag}
                    <button type="button" onClick={() => removeItem('tags', i)}>
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Size Chart Editor */}
            <div className="border border-border rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setSizeChartOpen(!sizeChartOpen)}
                className="w-full flex items-center justify-between px-4 py-3 bg-muted/30 hover:bg-muted/50 transition-colors text-sm font-medium"
              >
                <div className="flex items-center gap-2">
                  <Ruler size={16} className="text-muted-foreground" />
                  <span>Таблица размеров</span>
                  {formData.sizeChartData && (
                    <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                      Кастомная
                    </span>
                  )}
                </div>
                {sizeChartOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {sizeChartOpen && (
                <div className="p-4 space-y-4">
                  <p className="text-xs text-muted-foreground">
                    Настройте собственную таблицу размеров. Если оставить пустой — используется стандартная по категории.
                  </p>

                  {formData.sizeChartData ? (
                    <>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-2">Заголовки колонок (измерения)</p>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {formData.sizeChartData.headers.map((h, i) => (
                            <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-muted text-xs">
                              {h}
                              <button
                                type="button"
                                onClick={() => {
                                  const chart = formData.sizeChartData!;
                                  const headers = chart.headers.filter((_, hi) => hi !== i);
                                  const rows = chart.rows.map((r) => ({
                                    ...r,
                                    values: r.values.filter((_, vi) => vi !== i),
                                  }));
                                  setFormData((p) => ({ ...p, sizeChartData: { headers, rows } }));
                                }}
                              >
                                <X size={12} />
                              </button>
                            </span>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Обхват груди, Длина, Плечи…"
                            value={newColHeader}
                            onChange={(e) => setNewColHeader(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (!newColHeader.trim()) return;
                                const chart = formData.sizeChartData!;
                                setFormData((p) => ({
                                  ...p,
                                  sizeChartData: {
                                    headers: [...chart.headers, newColHeader.trim()],
                                    rows: chart.rows.map((r) => ({ ...r, values: [...r.values, ''] })),
                                  },
                                }));
                                setNewColHeader('');
                              }
                            }}
                            className="text-sm h-8"
                          />
                          <Button
                            type="button"
                            size="sm"
                            className="h-8"
                            onClick={() => {
                              if (!newColHeader.trim()) return;
                              const chart = formData.sizeChartData!;
                              setFormData((p) => ({
                                ...p,
                                sizeChartData: {
                                  headers: [...chart.headers, newColHeader.trim()],
                                  rows: chart.rows.map((r) => ({ ...r, values: [...r.values, ''] })),
                                },
                              }));
                              setNewColHeader('');
                            }}
                          >
                            <Plus size={14} />
                          </Button>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-2">Строки (размеры)</p>
                        {formData.sizeChartData.rows.length > 0 && (
                          <div className="overflow-x-auto mb-3">
                            <table className="w-full text-xs border-collapse">
                              <thead>
                                <tr className="bg-muted/50">
                                  <th className="px-2 py-1.5 text-left font-medium border border-border">Размер</th>
                                  {formData.sizeChartData.headers.map((h, i) => (
                                    <th key={i} className="px-2 py-1.5 text-left font-medium border border-border">{h}</th>
                                  ))}
                                  <th className="px-2 py-1.5 border border-border w-8"></th>
                                </tr>
                              </thead>
                              <tbody>
                                {formData.sizeChartData.rows.map((row, ri) => (
                                  <tr key={ri} className="hover:bg-muted/20">
                                    <td className="px-2 py-1 border border-border font-medium">{row.size}</td>
                                    {formData.sizeChartData!.headers.map((_, ci) => (
                                      <td key={ci} className="px-1 py-1 border border-border">
                                        <input
                                          type="text"
                                          value={row.values[ci] ?? ''}
                                          onChange={(e) => {
                                            const chart = formData.sizeChartData!;
                                            const rows = chart.rows.map((r, rIdx) => {
                                              if (rIdx !== ri) return r;
                                              const values = [...r.values];
                                              values[ci] = e.target.value;
                                              return { ...r, values };
                                            });
                                            setFormData((p) => ({ ...p, sizeChartData: { ...chart, rows } }));
                                          }}
                                          className="w-full min-w-[60px] bg-transparent border-none outline-none text-xs px-1 py-0.5 focus:bg-muted/30 rounded"
                                          placeholder="—"
                                        />
                                      </td>
                                    ))}
                                    <td className="px-1 py-1 border border-border text-center">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const chart = formData.sizeChartData!;
                                          setFormData((p) => ({
                                            ...p,
                                            sizeChartData: { ...chart, rows: chart.rows.filter((_, i) => i !== ri) },
                                          }));
                                        }}
                                        className="text-muted-foreground hover:text-destructive transition-colors"
                                      >
                                        <X size={12} />
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                        <div className="flex gap-2">
                          <Input
                            placeholder="XS, S, M, L, 46, 48…"
                            value={newRowSize}
                            onChange={(e) => setNewRowSize(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (!newRowSize.trim()) return;
                                const chart = formData.sizeChartData!;
                                setFormData((p) => ({
                                  ...p,
                                  sizeChartData: {
                                    ...chart,
                                    rows: [...chart.rows, { size: newRowSize.trim(), values: chart.headers.map(() => '') }],
                                  },
                                }));
                                setNewRowSize('');
                              }
                            }}
                            className="text-sm h-8"
                          />
                          <Button
                            type="button"
                            size="sm"
                            className="h-8"
                            onClick={() => {
                              if (!newRowSize.trim()) return;
                              const chart = formData.sizeChartData!;
                              setFormData((p) => ({
                                ...p,
                                sizeChartData: {
                                  ...chart,
                                  rows: [...chart.rows, { size: newRowSize.trim(), values: chart.headers.map(() => '') }],
                                },
                              }));
                              setNewRowSize('');
                            }}
                          >
                            <Plus size={14} />
                          </Button>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive text-xs"
                        onClick={() => setFormData((p) => ({ ...p, sizeChartData: null }))}
                      >
                        Удалить кастомную таблицу
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setFormData((p) => ({
                          ...p,
                          sizeChartData: { headers: ['Обхват груди (см)', 'Длина (см)'], rows: [] },
                        }))
                      }
                    >
                      <Plus size={14} /> Создать таблицу
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-border">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Сохранение...' : product ? 'Сохранить изменения' : 'Создать товар'}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Отмена
            </Button>
          </div>
        </form>
      </Card>
    </motion.div>
  );
}
