import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Plus, Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';
import { getColorOptions, PRODUCT_CATEGORIES } from '@/lib/colors';
import toast from 'react-hot-toast';
import type { Product } from '@/types';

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
  totalEdition?: number;
  isLimited: boolean;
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
    totalEdition: product?.totalEdition ?? undefined,
    isLimited: product?.isLimited ?? false,
  });

  const [newSize, setNewSize] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newVideo, setNewVideo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [colorOptions, setColorOptions] = useState(getColorOptions());

  // Обновляем палитру цветов при изменении категории
  useEffect(() => {
    setColorOptions(getColorOptions(formData.category));
  }, [formData.category]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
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
                <label className="text-sm font-medium mb-1.5 block">Остаток *</label>
                <Input
                  required
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                />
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
