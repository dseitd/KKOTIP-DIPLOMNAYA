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

    if (method === 'GET') return next.handle();

    return next.handle().pipe(
      tap(async () => {
        try {
          await this.prisma.auditLog.create({
            data: {
              userId: user?.sub ?? null,
              action: `${method} ${url}`,
              entity: context.getClass().name,
              entityId: request.params?.id ?? null,
              details: this.sanitizeBody(request.body) as Prisma.InputJsonValue,
              ipAddress: ip,
              userAgent: headers['user-agent'] ?? null,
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
