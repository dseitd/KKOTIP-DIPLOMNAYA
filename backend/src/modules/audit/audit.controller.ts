import { Controller, Post, Body, Req } from '@nestjs/common';
import { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';

interface PageViewDto {
  path: string;
  deviceFingerprint?: string;
}

@Controller('audit')
export class AuditController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('page-view')
  async recordPageView(
    @Body() dto: PageViewDto,
    @Req() req: Request & { user?: { sub?: string; email?: string }; ip?: string },
  ) {
    const user = req.user;
    const path = typeof dto?.path === 'string' ? dto.path.slice(0, 2048) : '/';
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: user?.sub ?? null,
          userEmail: user?.email ?? null,
          action: 'PAGE_VIEW',
          entity: 'Frontend',
          path,
          ipAddress: req.ip ?? req.socket?.remoteAddress ?? null,
          userAgent: req.headers['user-agent'] ?? null,
          deviceFingerprint: typeof dto?.deviceFingerprint === 'string' ? dto.deviceFingerprint.slice(0, 512) : null,
        },
      });
    } catch {
      // do not break client
    }
    return { ok: true };
  }
}
