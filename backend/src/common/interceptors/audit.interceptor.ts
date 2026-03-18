import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const { method, url, user, ip, headers } = request;
    const path = request.path ?? (typeof url === 'string' ? url.split('?')[0] : null);
    const isPageViewEndpoint = path?.endsWith('/audit/page-view');

    if (method === 'GET' || isPageViewEndpoint) return next.handle();

    return next.handle().pipe(
      tap(async () => {
        try {
          await this.prisma.auditLog.create({
            data: {
              userId: user?.sub ?? null,
              userEmail: user?.email ?? null,
              action: `${method} ${path ?? url}`,
              entity: context.getClass().name,
              entityId: request.params?.id ?? null,
              path: path ?? null,
              details: this.sanitizeBody(request.body) as Prisma.InputJsonValue,
              ipAddress: ip ?? null,
              userAgent: headers['user-agent'] ?? null,
              deviceFingerprint: (headers['x-device-fingerprint'] as string) ?? null,
            },
          });
        } catch {
          // audit log failure should never break the request
        }
      }),
    );
  }

  private sanitizeBody(body: Record<string, unknown>): Record<string, string | unknown> {
    if (!body) return {};
    const sanitized = { ...body };
    const sensitiveFields = ['password', 'passwordHash', 'token', 'secret'];
    for (const field of sensitiveFields) {
      if (field in sanitized) {
        sanitized[field] = '[REDACTED]';
      }
    }
    return sanitized;
  }
}
