import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Upload, Store, Link2, Image } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Brand } from '@/types';

export function BrandSettingsPage() {
  const { brand } = useOutletContext<{ brand: Brand }>();
  const queryClient = useQueryClient();

  const [name, setName] = useState(brand.name);
  const [slug, setSlug] = useState(brand.slug);
  const [description, setDescription] = useState(brand.description ?? '');
  const [logo, setLogo] = useState(brand.logo ?? '');
  const [coverImage, setCoverImage] = useState(brand.coverImage ?? '');
  const [socialLinks, setSocialLinks] = useState<Record<string, string>>(brand.socialLinks ?? {});
  const [uploading, setUploading] = useState<'logo' | 'cover' | null>(null);

  const updateBrand = useMutation({
    mutationFn: (dto: Partial<Brand>) => api.patch(`/brands/${brand.id}`, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand', 'my'] });
      toast.success('Бренд обновлён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const handleFileUpload = async (file: File, type: 'logo' | 'cover') => {
    if (!file.type.match(/^image\/(jpeg|png|webp|gif)$/)) {
      toast.error('Только JPG, PNG, WebP или GIF');
      return;
    }
    setUploading(type);
    try {
      const result = await api.upload<{ url: string }>('/upload/image', file);
      if (type === 'logo') setLogo(result.url);
      else setCoverImage(result.url);
      toast.success(type === 'logo' ? 'Логотип загружен' : 'Обложка загружена');
    } catch (e: unknown) {
      toast.error((e as { message?: string })?.message ?? 'Ошибка загрузки');
    } finally {
      setUploading(null);
    }
  };

  const handleSave = () => {
    updateBrand.mutate({
      name,
      slug,
      description: description || undefined,
      logo: logo || undefined,
      coverImage: coverImage || undefined,
      socialLinks: Object.keys(socialLinks).length > 0 ? socialLinks : undefined,
    });
  };

  const updateSocialLink = (platform: string, value: string) => {
    setSocialLinks((prev) => {
      const next = { ...prev };
      if (value) next[platform] = value;
      else delete next[platform];
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Настройки бренда</h1>
        <p className="text-sm text-muted-foreground mt-1">Профиль и оформление {brand.name}</p>
      </div>

      <div className="grid gap-6 max-w-2xl">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Store size={18} /> Основная информация
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Название</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Slug (URL)</label>
              <Input value={slug} onChange={(e) => setSlug(e.target.value)} />
              <p className="text-xs text-muted-foreground mt-1">merchwork.ru/brand/{slug}</p>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Описание</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full min-h-[100px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
                placeholder="Расскажите о вашем бренде…"
              />
            </div>
          </CardContent>
        </Card>

        {/* Media */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Image size={18} /> Медиа
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Логотип</label>
              <div className="flex items-center gap-4">
                {logo && (
                  <img src={logo} alt="Логотип" className="w-16 h-16 rounded-lg object-contain border border-border" />
                )}
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    disabled={uploading !== null}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file, 'logo');
                      e.target.value = '';
                    }}
                  />
                  <span className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-border bg-background hover:bg-muted text-sm font-medium transition-colors">
                    {uploading === 'logo' ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                    {logo ? 'Заменить' : 'Загрузить'}
                  </span>
                </label>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Обложка</label>
              <div className="flex items-center gap-4">
                {coverImage && (
                  <img src={coverImage} alt="Обложка" className="w-24 h-16 rounded-lg object-cover border border-border" />
                )}
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    disabled={uploading !== null}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file, 'cover');
                      e.target.value = '';
                    }}
                  />
                  <span className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-border bg-background hover:bg-muted text-sm font-medium transition-colors">
                    {uploading === 'cover' ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                    {coverImage ? 'Заменить' : 'Загрузить'}
                  </span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Social Links */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Link2 size={18} /> Социальные сети
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/...' },
              { key: 'telegram', label: 'Telegram', placeholder: 'https://t.me/...' },
              { key: 'vk', label: 'VK', placeholder: 'https://vk.com/...' },
              { key: 'website', label: 'Сайт', placeholder: 'https://...' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="text-sm font-medium mb-1.5 block">{label}</label>
                <Input
                  value={socialLinks[key] ?? ''}
                  onChange={(e) => updateSocialLink(key, e.target.value)}
                  placeholder={placeholder}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Button onClick={handleSave} disabled={updateBrand.isPending} className="w-fit">
          {updateBrand.isPending ? <Loader2 size={16} className="animate-spin" /> : 'Сохранить все изменения'}
        </Button>
      </div>
    </div>
  );
}
