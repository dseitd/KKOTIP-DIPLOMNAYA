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

  async getBrands() {
    return this.prisma.brand.findMany({
      select: {
        id: true,
        slug: true,
        name: true,
        isVerified: true,
        isActive: true,
        ownerId: true,
        _count: { select: { products: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async toggleBrandActive(brandId: string) {
    const brand = await this.prisma.brand.findUniqueOrThrow({
      where: { id: brandId },
      select: { id: true, isActive: true },
    });
    const next = !brand.isActive;
    await this.prisma.$transaction([
      this.prisma.brand.update({ where: { id: brandId }, data: { isActive: next } }),
      this.prisma.product.updateMany({ where: { brandId }, data: { isActive: next } }),
    ]);
    return { id: brandId, isActive: next };
  }

  async getBrandProducts(brandId: string) {
    // Админ видит все товары бренда, включая скрытые
    return this.prisma.product.findMany({
      where: { brandId },
      select: {
        id: true,
        name: true,
        slug: true,
        images: true,
        price: true,
        stock: true,
        isActive: true,
        color: true,
        colorName: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async toggleProductActive(productId: string) {
    const p = await this.prisma.product.findUniqueOrThrow({
      where: { id: productId },
      select: { id: true, isActive: true, brandId: true },
    });
    const next = !p.isActive;
    await this.prisma.product.update({
      where: { id: productId },
      data: { isActive: next },
    });
    return { id: productId, isActive: next, brandId: p.brandId };
  }

  async deleteProduct(productId: string) {
    // Нельзя удалить товар, если он уже использовался в заказах (история должна сохраниться)
    const anyOrderItem = await this.prisma.orderItem.findFirst({
      where: { productId },
      select: { id: true },
    });
    if (anyOrderItem) {
      throw new ForbiddenException('Нельзя удалить товар, который есть в заказах');
    }

    // CartItem/Review имеют Cascade на product, удалятся автоматически
    await this.prisma.product.delete({ where: { id: productId } });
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

  async deleteUser(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });

    if (user.role === 'ADMIN') {
      throw new ForbiddenException('Нельзя удалить главного администратора');
    }

    const [ownBrand, anyOrder] = await Promise.all([
      this.prisma.brand.findFirst({ where: { ownerId: userId } }),
      this.prisma.order.findFirst({ where: { userId } }),
    ]);

    if (ownBrand || anyOrder) {
      throw new ForbiddenException(
        'Нельзя удалить пользователя, у которого есть бренд или заказы',
      );
    }

    await this.prisma.user.delete({ where: { id: userId } });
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
      } else {
        await this.prisma.brand.update({
          where: { id: existingBrand.id },
          data: { isVerified: true, isActive: true },
        });
        await this.prisma.product.updateMany({
          where: { brandId: existingBrand.id },
          data: { isActive: true },
        });
      }
    } else {
      // Если снимаем роль владельца бренда — мягко отключаем бренд и его товары,
      // чтобы они пропали с витрины, но остались в базе.
      const ownBrand = await this.prisma.brand.findFirst({
        where: { ownerId: userId },
      });
      if (ownBrand) {
        await this.prisma.brand.update({
          where: { id: ownBrand.id },
          data: { isActive: false },
        });
        await this.prisma.product.updateMany({
          where: { brandId: ownBrand.id },
          data: { isActive: false },
        });
      }
    }

    return updated;
  }

  // ── Reviews Moderation ──

  async getReviews(status?: string, page = 1, limit = 20) {
    const where: Record<string, unknown> = {};
    if (status === 'pending') where.isApproved = false;
    else if (status === 'approved') where.isApproved = true;
    // 'rejected' not tracked separately — reviews are either approved or not

    const [items, total] = await Promise.all([
      this.prisma.review.findMany({
        skip: (page - 1) * limit,
        take: limit,
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
          product: { select: { id: true, name: true, slug: true, images: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.review.count({ where }),
    ]);
    return { items, total, page, totalPages: Math.ceil(total / limit) };
  }

  async approveReview(id: string) {
    return this.prisma.review.update({
      where: { id },
      data: { isApproved: true },
    });
  }

  async rejectReview(id: string) {
    // Delete the review (reject = remove)
    await this.prisma.review.delete({ where: { id } });
  }

  async bulkReviewAction(ids: string[], action: 'approve' | 'reject') {
    if (action === 'approve') {
      await this.prisma.review.updateMany({
        where: { id: { in: ids } },
        data: { isApproved: true },
      });
    } else {
      await this.prisma.review.deleteMany({
        where: { id: { in: ids } },
      });
    }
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
