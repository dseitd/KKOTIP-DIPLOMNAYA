import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardStats() {
    const [usersCount, brandsCount, productsCount, ordersCount, revenue] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.brand.count(),
        this.prisma.product.count({ where: { isActive: true } }),
        this.prisma.order.count(),
        this.prisma.order.aggregate({
          _sum: { total: true },
          where: { status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
        }),
      ]);

    return {
      users: usersCount,
      brands: brandsCount,
      products: productsCount,
      orders: ordersCount,
      revenue: revenue._sum.total ?? 0,
    };
  }

  async getUsers(page = 1, limit = 20, email?: string) {
    const where = email
      ? {
          email: {
            contains: email,
            mode: 'insensitive' as const,
          },
        }
      : undefined;
    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
        where,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);
    return { items, total, page, totalPages: Math.ceil(total / limit) };
  }

  async toggleUserActive(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (user.role === 'ADMIN') {
      throw new ForbiddenException('Главного администратора нельзя заблокировать');
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
    });
  }

  async verifyBrand(brandId: string) {
    return this.prisma.brand.update({
      where: { id: brandId },
      data: { isVerified: true },
    });
  }

  async deleteBrand(brandId: string) {
    const brand = await this.prisma.brand.findUniqueOrThrow({
      where: { id: brandId },
    });

    await this.prisma.$transaction([
      this.prisma.brand.delete({ where: { id: brandId } }),
      this.prisma.user.update({
        where: { id: brand.ownerId },
        data: { role: 'CUSTOMER' },
      }),
    ]);
  }

  async setUserRole(
    userId: string,
    role: 'CUSTOMER' | 'BRAND_OWNER' | 'ADMIN',
  ) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });

    // Нельзя менять роль уже существующего админа
    if (user.role === 'ADMIN' && role !== 'ADMIN') {
      throw new ForbiddenException('Нельзя изменить роль главного администратора');
    }

    // Нельзя создавать второго админа
    if (role === 'ADMIN' && user.role !== 'ADMIN') {
      const existingAdmin = await this.prisma.user.findFirst({
        where: { role: 'ADMIN' },
      });
      if (existingAdmin && existingAdmin.id !== userId) {
        throw new ForbiddenException('Уже существует главный администратор');
      }
    }

    // Нельзя понизить владельца бренда до клиента/другой роли, пока за ним закреплён бренд
    if (role !== 'BRAND_OWNER') {
      const ownBrand = await this.prisma.brand.findFirst({
        where: { ownerId: userId },
      });
      if (ownBrand) {
        throw new ForbiddenException(
          'Нельзя убрать роль владельца бренда, пока за пользователем закреплён бренд',
        );
      }
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    // Если пользователя повышают до владельца бренда —
    // гарантируем наличие (и верификацию) бренда, чтобы он появился в админке.
    if (role === 'BRAND_OWNER') {
      const existingBrand = await this.prisma.brand.findFirst({
        where: { ownerId: userId },
      });
      if (!existingBrand) {
        const baseName = user.name || user.email.split('@')[0] || 'Brand';
        const slugBase = baseName
          .toLowerCase()
          .replace(/[^a-z0-9\u0400-\u04FF]+/gi, '-')
          .replace(/^-+|-+$/g, '');
        let slug = slugBase || `brand-${userId.slice(0, 6)}`;
        let counter = 1;
        // Гарантируем уникальность slug
        // eslint-disable-next-line no-constant-condition
        while (true) {
          const exists = await this.prisma.brand.findUnique({ where: { slug } });
          if (!exists) break;
          slug = `${slugBase}-${counter++}`;
        }

        await this.prisma.brand.create({
          data: {
            ownerId: userId,
            name: baseName,
            slug,
            isVerified: true,
            isActive: true,
          },
        });
      } else if (!existingBrand.isVerified) {
        await this.prisma.brand.update({
          where: { id: existingBrand.id },
          data: { isVerified: true },
        });
      }
    }

    return updated;
  }

  async getAuditLogs(page = 1, limit = 50) {
    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        skip: (page - 1) * limit,
        take: limit,
        include: { user: { select: { email: true, name: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.auditLog.count(),
    ]);
    return { items, total, page, totalPages: Math.ceil(total / limit) };
  }
}
