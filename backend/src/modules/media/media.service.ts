import { BadRequestException, Injectable } from '@nestjs/common';
import sharp from 'sharp';

type CacheEntry = {
  buffer: Buffer;
  contentType: string;
  createdAt: number;
};

@Injectable()
export class MediaService {
  // Простая in-memory LRU-ish cache
  private cache = new Map<string, CacheEntry>();
  private readonly maxEntries = 250;
  private readonly ttlMs = 1000 * 60 * 60 * 12; // 12h

  private touch(key: string) {
    const v = this.cache.get(key);
    if (!v) return;
    this.cache.delete(key);
    this.cache.set(key, v);
  }

  private setCache(key: string, entry: CacheEntry) {
    this.cache.set(key, entry);
    while (this.cache.size > this.maxEntries) {
      const oldestKey = this.cache.keys().next().value as string | undefined;
      if (!oldestKey) break;
      this.cache.delete(oldestKey);
    }
  }

  private isPrivateHost(hostname: string) {
    const h = hostname.toLowerCase();
    if (h === 'localhost' || h.endsWith('.local')) return true;
    // block obvious private ranges when hostname is an IP
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h)) {
      if (h.startsWith('10.')) return true;
      if (h.startsWith('127.')) return true;
      if (h.startsWith('192.168.')) return true;
      const m = h.match(/^172\.(\d{1,3})\./);
      if (m) {
        const n = Number(m[1]);
        if (n >= 16 && n <= 31) return true;
      }
    }
    return false;
  }

  private validateUrl(raw: string) {
    let u: URL;
    try {
      u = new URL(raw);
    } catch {
      throw new BadRequestException('Invalid url');
    }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') {
      throw new BadRequestException('Invalid url');
    }
    if (this.isPrivateHost(u.hostname)) {
      throw new BadRequestException('Blocked url');
    }
    return u;
  }

  async getResizedImage(params: { url: string; width: number; quality: number }) {
    const u = this.validateUrl(params.url);
    const width = Math.max(48, Math.min(800, Math.floor(params.width)));
    const quality = Math.max(30, Math.min(85, Math.floor(params.quality)));

    const key = `${u.toString()}|w=${width}|q=${quality}`;
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.createdAt < this.ttlMs) {
      this.touch(key);
      return cached;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    try {
      let res: Response;
      try {
        res = await fetch(u.toString(), {
          signal: controller.signal,
          // не отправляем cookies
          credentials: 'omit' as RequestCredentials,
          redirect: 'follow',
          headers: {
            // Некоторые CDN/сайты режут “пустые” запросы без UA/Accept
            'user-agent':
              'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
          },
        });
      } catch {
        // e.g. DNS errors / connection reset / blocked host
        throw new BadRequestException('Failed to fetch image');
      }
      if (!res.ok) {
        throw new BadRequestException('Failed to fetch image');
      }
      const arrayBuf = await res.arrayBuffer();
      const input = Buffer.from(arrayBuf);
      if (input.length > 10 * 1024 * 1024) {
        throw new BadRequestException('Image too large');
      }

      const buffer = await sharp(input)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality })
        .toBuffer();

      const entry: CacheEntry = {
        buffer,
        contentType: 'image/webp',
        createdAt: Date.now(),
      };
      this.setCache(key, entry);
      return entry;
    } finally {
      clearTimeout(timeout);
    }
  }
}

