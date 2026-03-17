import { Injectable, BadRequestException } from '@nestjs/common';
import sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';

const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const ALLOWED_VIDEO_MIMES = ['video/mp4', 'video/webm', 'video/quicktime'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
const UPLOAD_DIR = process.env.UPLOAD_DIR ?? './uploads';
const THUMBS_DIR = path.join(UPLOAD_DIR, 'thumbs');

@Injectable()
export class UploadService {
  async processAndSaveImage(file: Express.Multer.File): Promise<string> {
    if (!file) throw new BadRequestException('No file provided');

    if (!ALLOWED_IMAGE_MIMES.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed: ${ALLOWED_IMAGE_MIMES.join(', ')}`,
      );
    }

    if (file.size > MAX_IMAGE_SIZE) {
      throw new BadRequestException('File too large. Max 5MB');
    }

    this.simulateVirusScan(file.buffer);

    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.mkdir(THUMBS_DIR, { recursive: true });

    // GIF сохраняем как есть, чтобы не потерять анимацию
    if (file.mimetype === 'image/gif') {
      const filename = `${uuidv4()}.gif`;
      const uploadPath = path.join(UPLOAD_DIR, filename);
      await fs.writeFile(uploadPath, file.buffer);
      return `/uploads/${filename}`;
    }

    try {
      await sharp(file.buffer).metadata();
    } catch {
      throw new BadRequestException('File is not a valid image');
    }

    const filename = `${uuidv4()}.webp`;
    const uploadPath = path.join(UPLOAD_DIR, filename);
    const thumbPath = path.join(THUMBS_DIR, filename);

    const pipeline = sharp(file.buffer).rotate();

    await Promise.all([
      pipeline
        .clone()
        .resize(1400, 1400, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 85 })
        .toFile(uploadPath),
      pipeline
        .clone()
        .resize(420, 420, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 65 })
        .toFile(thumbPath),
    ]);

    return `/uploads/${filename}`;
  }

  async processAndSaveVideo(file: Express.Multer.File): Promise<string> {
    if (!file) throw new BadRequestException('No file provided');

    if (!ALLOWED_VIDEO_MIMES.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed: ${ALLOWED_VIDEO_MIMES.join(', ')}`,
      );
    }

    if (file.size > MAX_VIDEO_SIZE) {
      throw new BadRequestException('File too large. Max 50MB');
    }

    this.simulateVirusScan(file.buffer);

    const ext = file.mimetype === 'video/webm' ? 'webm' : 'mp4';
    const filename = `${uuidv4()}.${ext}`;
    const uploadPath = path.join(UPLOAD_DIR, filename);

    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(uploadPath, file.buffer);

    return `/uploads/${filename}`;
  }

  private simulateVirusScan(buffer: Buffer): void {
    const signatures = [
      Buffer.from('4d5a', 'hex'), // PE executable
      Buffer.from('7f454c46', 'hex'), // ELF
    ];

    for (const sig of signatures) {
      if (buffer.subarray(0, sig.length).equals(sig)) {
        throw new BadRequestException('Suspicious file detected');
      }
    }
  }
}
