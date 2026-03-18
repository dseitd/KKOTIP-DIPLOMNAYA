import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

interface CreateDiscountDto {
  code: string;
  type?: 'PERCENTAGE' | 'FIXED';
  value: number;
  minOrderAmount?: number;
  maxUses?: number;
  expiresAt?: string;
}

@Injectable()
export class DiscountsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(brandId: string, userId: string, dto: CreateDiscountDto) {
    await this.verifyOwnership(brandId, userId);

    return this.prisma.discountCode.create({
      data: {
        brandId,
        code: dto.code.toUpperCase().trim(),
        type: dto.type ?? 'PERCENTAGE',
        value: dto.value,
        minOrderAmount: dto.minOrderAmount,
        maxUses: dto.maxUses,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
      },
    });
  }

  async findByBrand(brandId: string) {
    return this.prisma.discountCode.findMany({
      where: { brandId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, brandId: string, userId: string, dto: Partial<CreateDiscountDto & { isActive: boolean }>) {
    await this.verifyOwnership(brandId, userId);
    const discount = await this.prisma.discountCode.findFirst({ where: { id, brandId } });
    if (!discount) throw new NotFoundException('Промокод не найден');

    return this.prisma.discountCode.update({
      where: { id },
      data: {
        ...(dto.code !== undefined && { code: dto.code.toUpperCase().trim() }),
        ...(dto.type !== undefined && { type: dto.type }),
        ...(dto.value !== undefined && { value: dto.value }),
        ...(dto.minOrderAmount !== undefined && { minOrderAmount: dto.minOrderAmount }),
        ...(dto.maxUses !== undefined && { maxUses: dto.maxUses }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.expiresAt !== undefined && { expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null }),
      },
    });
  }

  async delete(id: string, brandId: string, userId: string) {
    await this.verifyOwnership(brandId, userId);
    const discount = await this.prisma.discountCode.findFirst({ where: { id, brandId } });
    if (!discount) throw new NotFoundException('Промокод не найден');

    await this.prisma.discountCode.delete({ where: { id } });
  }

  async validateOnly(code: string, brandId: string, orderTotal: number) {
    const discount = await this.prisma.discountCode.findFirst({
      where: { code: code.toUpperCase().trim(), brandId, isActive: true },
    });

    if (!discount) return { valid: false, message: 'Промокод не найден или неактивен' };
    if (discount.expiresAt && discount.expiresAt < new Date()) {
      return { valid: false, message: 'Срок действия промокода истёк' };
    }
    if (discount.maxUses && discount.usedCount >= discount.maxUses) {
      return { valid: false, message: 'Промокод использован максимальное количество раз' };
    }
    if (discount.minOrderAmount && orderTotal < Number(discount.minOrderAmount)) {
      return { valid: false, message: `Минимальная сумма заказа: ${discount.minOrderAmount} ₽` };
    }

    const discountAmount = discount.type === 'PERCENTAGE'
      ? orderTotal * (Number(discount.value) / 100)
      : Number(discount.value);

    return {
      valid: true,
      discountAmount: Math.min(discountAmount, orderTotal),
      type: discount.type,
      value: Number(discount.value),
    };
  }

  async validateAndApply(code: string, brandId: string, orderTotal: number) {
    const discount = await this.prisma.discountCode.findFirst({
      where: { code: code.toUpperCase().trim(), brandId, isActive: true },
    });

    if (!discount) throw new NotFoundException('Промокод не найден или неактивен');
    if (discount.expiresAt && discount.expiresAt < new Date()) {
      throw new ForbiddenException('Срок действия промокода истёк');
    }
    if (discount.maxUses && discount.usedCount >= discount.maxUses) {
      throw new ForbiddenException('Промокод использован максимальное количество раз');
    }
    if (discount.minOrderAmount && orderTotal < Number(discount.minOrderAmount)) {
      throw new ForbiddenException(`Минимальная сумма заказа: ${discount.minOrderAmount} ₽`);
    }

    const discountAmount = discount.type === 'PERCENTAGE'
      ? orderTotal * (Number(discount.value) / 100)
      : Number(discount.value);

    // Increment usage
    await this.prisma.discountCode.update({
      where: { id: discount.id },
      data: { usedCount: { increment: 1 } },
    });

    return {
      discountAmount: Math.min(discountAmount, orderTotal),
      discountCode: discount,
    };
  }

  private async verifyOwnership(brandId: string, userId: string) {
    const brand = await this.prisma.brand.findUnique({ where: { id: brandId }, select: { ownerId: true } });
    if (!brand || brand.ownerId !== userId) {
      throw new ForbiddenException('Нет доступа');
    }
  }
}
