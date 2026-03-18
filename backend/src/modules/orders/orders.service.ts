import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrderDto, DeliveryMethod } from './dto/orders.dto';
import { Decimal } from '@prisma/client/runtime/library';
import { OrderStatus, Prisma } from '@prisma/client';
import { DiscountsService } from '../discounts/discounts.service';

interface ProductWithPrice {
  id: string;
  name: string;
  price: Decimal;
  stock: number;
}

export interface PaginatedOrders {
  items: object[];
  total: number;
  page: number;
  totalPages: number;
}

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly discounts: DiscountsService,
  ) {}

  async create(userId: string, dto: CreateOrderDto) {
    if (!dto.items?.length) {
      throw new BadRequestException('Order must have at least one item');
    }

    let shippingAddress: Record<string, unknown>;
    if (dto.addressId) {
      const addr = await this.prisma.userAddress.findFirst({
        where: { id: dto.addressId, userId },
      });
      if (!addr) {
        throw new BadRequestException('Saved address not found');
      }
      shippingAddress = {
        street: addr.street,
        city: addr.city,
        state: addr.state,
        zip: addr.zip,
        country: addr.country,
        recipientName: addr.recipientName ?? undefined,
        contactPhone: addr.contactPhone ?? undefined,
      };
    } else if (dto.shippingAddress) {
      shippingAddress = { ...dto.shippingAddress };
    } else {
      throw new BadRequestException('Provide addressId or shippingAddress');
    }

    return this.prisma.$transaction(async (tx) => {
      const productIds = dto.items.map((i) => i.productId);
      const products = await tx.product.findMany({
        where: { id: { in: productIds }, isActive: true },
      });

      if (products.length !== productIds.length) {
        const foundIds = new Set(products.map((p: ProductWithPrice) => p.id));
        const missing = productIds.filter((id) => !foundIds.has(id));
        throw new BadRequestException(
          `Products not found or inactive: ${missing.join(', ')}`,
        );
      }

      const productMap = new Map<string, ProductWithPrice>(
        products.map((p: ProductWithPrice) => [p.id, p]),
      );

      for (const item of dto.items) {
        const product = productMap.get(item.productId);
        if (!product) continue;
        if (product.stock < item.quantity) {
          throw new BadRequestException(
            `Insufficient stock for product ${product.name}. Available: ${product.stock}`,
          );
        }
      }

      let total = new Decimal(0);
      const orderItemsData: Array<{
        productId: string;
        quantity: number;
        price: Decimal;
        size?: string;
        color?: string;
      }> = [];

      for (const item of dto.items) {
        const product = productMap.get(item.productId)!;
        const lineTotal = new Decimal(product.price).mul(item.quantity);
        total = total.add(lineTotal);
        orderItemsData.push({
          productId: item.productId,
          quantity: item.quantity,
          price: product.price,
          size: item.size,
          color: item.color,
        });
      }

      // Apply discount code if provided
      let discountAmount: Decimal | undefined;
      let appliedCode: string | undefined;
      if (dto.discountCode && dto.discountBrandId) {
        try {
          const discountResult = await this.discounts.validateAndApply(
            dto.discountCode,
            dto.discountBrandId,
            total.toNumber(),
          );
          discountAmount = new Decimal(discountResult.discountAmount);
          appliedCode = dto.discountCode.toUpperCase().trim();
          total = total.sub(discountAmount);
          if (total.lessThan(0)) total = new Decimal(0);
        } catch {
          // Invalid discount code — ignore silently (or could throw if we want strict validation)
        }
      }

      for (const item of dto.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      const order = await tx.order.create({
        data: {
          userId,
          total,
          paymentProvider: dto.paymentProvider,
          deliveryMethod: dto.deliveryMethod as 'CDEK' | 'RUSSIAN_POST' | undefined,
          shippingAddress: shippingAddress as object,
          contactEmail: dto.contactEmail,
          contactPhone: dto.contactPhone,
          ...(appliedCode && discountAmount && {
            discountCode: appliedCode,
            discountAmount,
          }),
          items: {
            create: orderItemsData.map((o) => ({
              productId: o.productId,
              quantity: o.quantity,
              price: o.price,
              size: o.size,
              color: o.color,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, name: true, slug: true, brandId: true },
              },
            },
          },
        },
      });

      return order;
    });
  }

  async findByUser(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, brandId: true },
            },
          },
        },
      },
    });
  }

  async findById(id: string, userId: string, userRole?: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, name: true } },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                brandId: true,
                brand: { select: { ownerId: true } },
              },
            },
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const isAdmin = userRole === 'ADMIN';
    const isOwner = order.userId === userId;
    const isBrandOwnerWithAccess =
      userRole === 'BRAND_OWNER' &&
      order.items.some(
        (item: { product: { brand: { ownerId: string } | null } }) =>
          item.product.brand?.ownerId === userId,
      );

    if (!isOwner && !isAdmin && !isBrandOwnerWithAccess) {
      throw new ForbiddenException('You do not have access to this order');
    }

    return order;
  }

  async updateStatus(
    id: string,
    status: OrderStatus,
    userId?: string,
    userRole?: string,
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, brandId: true, brand: { select: { ownerId: true } } },
            },
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (userRole === 'BRAND_OWNER' && userId) {
      const hasMyProduct = order.items.some(
        (item: { product: { brand: { ownerId: string } } }) =>
          item.product.brand?.ownerId === userId,
      );
      if (!hasMyProduct) {
        throw new ForbiddenException('This order does not contain your brand products');
      }
    }

    return this.prisma.order.update({
      where: { id },
      data: { status },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, brandId: true },
            },
          },
        },
      },
    });
  }

  async findAll(page: number = 1, limit: number = 20): Promise<PaginatedOrders> {
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.order.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, name: true, slug: true, brandId: true },
              },
            },
          },
          user: {
            select: { id: true, email: true, name: true },
          },
        },
      }),
      this.prisma.order.count(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return { items, total, page, totalPages };
  }
}
