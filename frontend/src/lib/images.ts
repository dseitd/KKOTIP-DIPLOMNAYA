export function thumbUrl(src: string | undefined | null, opts?: { w?: number; q?: number }) {
  const url = (src ?? '').trim();
  if (!url) return '/placeholder-product.webp';
  // Для /uploads используем заранее сгенерированную миниатюру (если есть)
  if (url.startsWith('/uploads/') && !url.startsWith('/uploads/thumbs/')) {
    const filename = url.split('/').pop();
    if (filename) return `/uploads/thumbs/${filename}`;
    return url;
  }
  // Для локальных ассетов/заглушек/уже-обработанных ссылок не делаем прокси
  if (url.startsWith('/api/v1/media/image') || url.startsWith('/') || url.startsWith('data:')) {
    return url;
  }

  const w = opts?.w ?? 320;
  const q = opts?.q ?? 60;
  return `/api/v1/media/image?url=${encodeURIComponent(url)}&w=${w}&q=${q}`;
}

export function blurPlaceholderUrl(src: string | undefined | null) {
  const url = (src ?? '').trim();
  if (!url) return undefined;
  // Для /uploads можно использовать ту же миниатюру — браузер сам размылит
  if (url.startsWith('/uploads/')) {
    return thumbUrl(url, { w: 24, q: 35 });
  }
  return `/api/v1/media/image?url=${encodeURIComponent(url)}&w=24&q=30`;
}

