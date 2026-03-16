import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async getCart(userId: string) {
    return this.prisma.cartItem.findMany({
      where: { userId },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            images: true,
            stock: true,
            color: true,
            colorName: true,
            brand: { select: { slug: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addItem(
    userId: string,
    productId: string,
    quantity: number,
    size?: string,
    color?: string,
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product || !product.isActive) {
      throw new BadRequestException('Product not available');
    }
    if (product.stock < quantity) {
      throw new BadRequestException('Not enough stock');
    }

    return this.prisma.cartItem.upsert({
      where: {
        userId_productId_size_color: { userId, productId, size: size ?? '', color: color ?? '' },
      },
      create: { userId, productId, quantity, size, color },
      update: { quantity },
    });
  }

  async removeItem(userId: string, itemId: string) {
    return this.prisma.cartItem.deleteMany({
      where: { id: itemId, userId },
    });
  }

  async clearCart(userId: string) {
    return this.prisma.cartItem.deleteMany({ where: { userId } });
  }
}
