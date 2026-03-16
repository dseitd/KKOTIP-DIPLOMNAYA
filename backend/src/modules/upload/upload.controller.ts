import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Roles } from '../../common/decorators/roles.decorator';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly upload: UploadService) {}

  @Roles('BRAND_OWNER', 'ADMIN')
  @Post('image')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
      storage: undefined,
    }),
  )
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    const url = await this.upload.processAndSaveImage(file);
    return { url };
  }

  @Roles('BRAND_OWNER', 'ADMIN')
  @Post('video')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 50 * 1024 * 1024 }, // 50MB for videos
      storage: undefined,
    }),
  )
  async uploadVideo(@UploadedFile() file: Express.Multer.File) {
    const url = await this.upload.processAndSaveVideo(file);
    return { url };
  }
}
