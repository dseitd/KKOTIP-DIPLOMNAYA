import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { MediaService } from './media.service';
import { Public } from '../../common/decorators/public.decorator';

@Controller('media')
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Public()
  @Get('image')
  async image(
    @Query('url') url: string,
    @Query('w') w: string,
    @Query('q') q: string,
    @Res() res: Response,
  ) {
    const width = Number(w || 320);
    const quality = Number(q || 60);
    try {
      const { buffer, contentType } = await this.media.getResizedImage({
        url,
        width,
        quality,
      });

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400, immutable');
      res.status(200).send(buffer);
    } catch {
      // Do not crash the app for broken remote images
      res.setHeader('Cache-Control', 'no-store');
      res.status(404).end();
    }
  }
}

