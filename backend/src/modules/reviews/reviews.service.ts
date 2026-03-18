import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async getProductReviews(productId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.review.findMany({
        where: { productId, isApproved: true },
        include: {
          user: { select: { id: true, name: true, avatar: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.review.count({ where: { productId, isApproved: true } }),
    ]);

    const agg = await this.prisma.review.aggregate({
      where: { productId, isApproved: true },
      _avg: { rating: true },
    });

    return {
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      averageRating: agg._avg.rating ?? null,
    };
  }

  async createReview(
    userId: string,
    productId: string,
    rating: number,
    comment?: string,
  ) {
    if (rating < 1 || rating > 5) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');

    // Check for existing review
    const existing = await this.prisma.review.findUnique({
      where: { userId_productId: { userId, productId } },
    });
    if (existing) throw new ConflictException('You have already reviewed this product');

    // Check user has a DELIVERED order containing this product
    const delivered = await this.prisma.orderItem.findFirst({
      where: {
        productId,
        order: { userId, status: 'DELIVERED' },
      },
    });
    if (!delivered) {
      throw new ForbiddenException('You can only review products you have purchased and received');
    }

    return this.prisma.review.create({
      data: { userId, productId, rating, comment },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });
  }

  async canReview(userId: string, productId: string): Promise<{ canReview: boolean }> {
    const delivered = await this.prisma.orderItem.findFirst({
      where: {
        productId,
        order: { userId, status: 'DELIVERED' },
      },
    });
    return { canReview: !!delivered };
  }

  async deleteReview(id: string, userId: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');
    if (review.userId !== userId) throw new ForbiddenException('Not your review');
    await this.prisma.review.delete({ where: { id } });
  }
}
