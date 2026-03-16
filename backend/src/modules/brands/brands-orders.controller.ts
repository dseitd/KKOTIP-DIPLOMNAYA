import { Controller, Get, Param, Query } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../prisma/prisma.service';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

@Controller('brands')
export class BrandsOrdersController {
  constructor(private readonly prisma: PrismaService) {}

  @Roles('BRAND_OWNER')
  @Get(':brandId/stats')
  async getBrandStats(
    @Param('brandId') brandId: string,
    @CurrentUser('sub') userId: string,
  ) {
    // Проверяем, что бренд принадлежит пользователю
    const brand = await this.prisma.brand.findUnique({
      where: { id: brandId },
    });

    if (!brand || brand.ownerId !== userId) {
      throw new ForbiddenException('You do not own this brand');
    }

    // Получаем все товары бренда
    const products = await this.prisma.product.findMany({
      where: { brandId, isActive: true },
      select: { id: true },
    });

    const productIds = products.map((p) => p.id);

    // Статистика заказов
    const [totalOrders, pendingOrders, totalRevenue, totalProducts] = await Promise.all([
      this.prisma.order.count({
        where: {
          items: {
            some: {
              productId: { in: productIds },
            },
          },
        },
      }),
      this.prisma.order.count({
        where: {
          status: { in: ['PENDING', 'PAID'] },
          items: {
            some: {
              productId: { in: productIds },
            },
          },
        },
      }),
      this.prisma.order.aggregate({
        where: {
          status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] },
          items: {
            some: {
              productId: { in: productIds },
            },
          },
        },
        _sum: {
          total: true,
        },
      }),
      this.prisma.product.count({
        where: { brandId, isActive: true },
      }),
    ]);

    return {
      totalOrders,
      pendingOrders,
      totalRevenue: Number(totalRevenue._sum.total ?? 0),
      totalProducts,
    };
  }

  @Roles('BRAND_OWNER')
  @Get(':brandId/orders')
  async getBrandOrders(
    @Param('brandId') brandId: string,
    @CurrentUser('sub') userId: string,
    @Query('status') status?: string,
  ) {
    // Проверяем, что бренд принадлежит пользователю
    const brand = await this.prisma.brand.findUnique({
      where: { id: brandId },
    });

    if (!brand || brand.ownerId !== userId) {
      throw new ForbiddenException('You do not own this brand');
    }

    // Получаем все товары бренда
    const products = await this.prisma.product.findMany({
      where: { brandId, isActive: true },
      select: { id: true },
    });

    const productIds = products.map((p) => p.id);

    // Фильтр по статусу
    const where: any = {
      items: {
        some: {
          productId: { in: productIds },
        },
      },
    };

    if (status) {
      where.status = status;
    }

    // Получаем заказы с данными пользователя
    const orders = await this.prisma.order.findMany({
      where,
      include: {
        user: {
          select: { id: true, email: true, name: true },
        },
        items: {
          where: {
            productId: { in: productIds },
          },
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                images: true,
                price: true,
                brandId: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return orders;
  }

  @Roles('BRAND_OWNER')
  @Get(':brandId/cart-insights')
  async getCartInsights(
    @Param('brandId') brandId: string,
    @CurrentUser('sub') userId: string,
  ) {
    const brand = await this.prisma.brand.findUnique({
      where: { id: brandId },
    });

    if (!brand || brand.ownerId !== userId) {
      throw new ForbiddenException('You do not own this brand');
    }

    const productIds = await this.prisma.product
      .findMany({
        where: { brandId, isActive: true },
        select: { id: true },
      })
      .then((rows) => rows.map((p) => p.id));

    if (productIds.length === 0) {
      return [];
    }

    const cartItems = await this.prisma.cartItem.findMany({
      where: { productId: { in: productIds } },
      include: {
        product: {
          select: { id: true, name: true, slug: true, images: true, price: true },
        },
        user: {
          select: { id: true, email: true, name: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return cartItems;
  }
}
