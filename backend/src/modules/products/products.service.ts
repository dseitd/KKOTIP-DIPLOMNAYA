import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductQueryDto,
  ProductSortBy,
} from './dto/products.dto';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
}

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ProductQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      isActive: true,
    };

    if (query.search?.trim()) {
      where.name = {
        contains: query.search.trim(),
        mode: 'insensitive',
      };
    }

    if (query.category) {
      where.category = query.category;
    }

    if (query.brandId) {
      where.brandId = query.brandId;
    }

    if (query.minPrice != null || query.maxPrice != null) {
      const priceFilter: Record<string, number> = {};
      if (query.minPrice != null) priceFilter.gte = query.minPrice;
      if (query.maxPrice != null) priceFilter.lte = query.maxPrice;
      where.price = priceFilter;
    }

    if (query.isLimited != null) {
      where.isLimited = query.isLimited;
    }

    if (query.inStock) {
      where.stock = { gt: 0 };
    }

    const orderBy = this.buildOrderBy(query.sortBy);

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where: where as object,
        skip,
        take: limit,
        orderBy: orderBy as object,
        include: {
          brand: { select: { id: true, slug: true, name: true } },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return { items, total, page, totalPages };
  }

  private buildOrderBy(sortBy?: ProductSortBy) {
    switch (sortBy) {
      case ProductSortBy.PRICE_ASC:
        return { price: 'asc' };
      case ProductSortBy.PRICE_DESC:
        return { price: 'desc' };
      case ProductSortBy.NEWEST:
        return { createdAt: 'desc' };
      case ProductSortBy.POPULAR:
        return { orderItems: { _count: 'desc' } };
      default:
        return { createdAt: 'desc' };
    }
  }

  async findBySlug(brandSlug: string, productSlug: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        slug: productSlug,
        isActive: true,
        brand: { slug: brandSlug, isActive: true },
      },
      include: {
        brand: { select: { id: true, slug: true, name: true, logo: true } },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Если у товара есть variantGroupId, загружаем все варианты из этой группы
    let variants: Array<{
      id: string;
      slug: string;
      color: string | null;
      colorName: string | null;
      stock: number;
      price: any;
      images: any;
    }> = [];
    if (product.variantGroupId) {
      variants = await this.prisma.product.findMany({
        where: {
          variantGroupId: product.variantGroupId,
          isActive: true,
          id: { not: product.id }, // Исключаем текущий товар
        },
        select: {
          id: true,
          slug: true,
          color: true,
          colorName: true,
          stock: true,
          price: true,
          images: true,
        },
      });
    }

    const reviewAgg = await this.prisma.review.aggregate({
      where: { productId: product.id, isApproved: true },
      _avg: { rating: true },
      _count: { id: true },
    });

    return {
      ...product,
      variants,
      averageRating: reviewAgg._avg.rating ?? null,
      reviewCount: reviewAgg._count.id,
    };
  }

  async findById(id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, isActive: true },
      include: {
        brand: { select: { id: true, slug: true, name: true } },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async getBrandIdByOwnerId(ownerId: string): Promise<string> {
    const brand = await this.prisma.brand.findUnique({
      where: { ownerId },
      select: { id: true },
    });

    if (!brand) {
      throw new ForbiddenException('You must have a brand to perform this action');
    }

    return brand.id;
  }

  async create(ownerId: string, dto: CreateProductDto) {
    const brandId = await this.getBrandIdByOwnerId(ownerId);

    let slug = slugify(dto.name);
    if (!slug) slug = 'product';

    let attempts = 0;
    const maxAttempts = 10;
    while (attempts < maxAttempts) {
      try {
        const normalizedSizeStocks =
          dto.sizeStocks && typeof dto.sizeStocks === 'object'
            ? Object.fromEntries(
                Object.entries(dto.sizeStocks)
                  .filter(([k, v]) => dto.sizes.includes(k))
                  .map(([k, v]) => [k, Math.max(0, Math.floor(Number(v) || 0))]),
              )
            : {};
        const computedStock =
          Object.keys(normalizedSizeStocks).length > 0
            ? Object.values(normalizedSizeStocks).reduce((s, n) => s + n, 0)
            : dto.stock;

        const product = await this.prisma.product.create({
          data: {
            name: dto.name,
            slug: attempts > 0 ? `${slug}-${attempts}` : slug,
            description: dto.description,
            brandDescription: dto.brandDescription,
            price: dto.price,
            comparePrice: dto.comparePrice,
            brandId,
            images: dto.images,
            videos: dto.videos ?? [],
            sizes: dto.sizes,
            color: dto.color,
            colorName: dto.colorName,
            category: dto.category,
            tags: dto.tags ?? [],
            stock: computedStock,
            sizeStocks: normalizedSizeStocks as unknown as object,
            totalEdition: dto.totalEdition,
            isLimited: dto.isLimited ?? false,
          },
          include: {
            brand: { select: { id: true, slug: true, name: true } },
          },
        });
        return product;
      } catch (err: unknown) {
        const isUniqueViolation =
          err &&
          typeof err === 'object' &&
          'code' in err &&
          (err as { code: string }).code === 'P2002';
        if (isUniqueViolation) {
          attempts++;
          if (attempts >= maxAttempts) {
            throw new ConflictException(
              'Could not generate unique slug. Try a different product name.',
            );
          }
        } else {
          throw err;
        }
      }
    }

    throw new ConflictException(
      'Could not generate unique slug. Try a different product name.',
    );
  }

  async update(id: string, ownerId: string, dto: UpdateProductDto) {
    const brandId = await this.getBrandIdByOwnerId(ownerId);

    const existing = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Product not found');
    }

    if (existing.brandId !== brandId) {
      throw new ForbiddenException('You do not own this product');
    }

    const data: Record<string, unknown> = {};

    if (dto.name != null) data.name = dto.name;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.brandDescription !== undefined) data.brandDescription = dto.brandDescription;
    if (dto.price != null) data.price = dto.price;
    if (dto.comparePrice !== undefined) data.comparePrice = dto.comparePrice;
    if (dto.images != null) data.images = dto.images;
    if (dto.videos !== undefined) data.videos = dto.videos;
    if (dto.sizes != null) data.sizes = dto.sizes;
    if (dto.color !== undefined) data.color = dto.color;
    if (dto.colorName !== undefined) data.colorName = dto.colorName;
    if (dto.variantGroupId !== undefined) data.variantGroupId = dto.variantGroupId;
    if (dto.category !== undefined) data.category = dto.category;
    if (dto.tags !== undefined) data.tags = dto.tags;
    if (dto.stock != null) data.stock = dto.stock;
    if (dto.sizeStocks !== undefined) {
      const baseSizes = (dto.sizes ?? (existing.sizes as unknown as string[])) ?? [];
      const normalizedSizeStocks =
        dto.sizeStocks && typeof dto.sizeStocks === 'object'
          ? Object.fromEntries(
              Object.entries(dto.sizeStocks)
                .filter(([k]) => baseSizes.includes(k))
                .map(([k, v]) => [k, Math.max(0, Math.floor(Number(v) || 0))]),
            )
          : {};
      (data as Record<string, unknown>).sizeStocks = normalizedSizeStocks as unknown as object;
      (data as Record<string, unknown>).stock = Object.values(normalizedSizeStocks).reduce((s, n) => s + n, 0);
    }
    if (dto.totalEdition !== undefined) data.totalEdition = dto.totalEdition;
    if (dto.isLimited !== undefined) data.isLimited = dto.isLimited;
    if (dto.sizeChartData !== undefined) data.sizeChartData = dto.sizeChartData ?? null;

    // If name changes, we also update slug (must remain unique per brand)
    const baseSlug = dto.name != null ? (slugify(dto.name) || existing.slug) : existing.slug;

    const attemptUpdate = async (slugAttempt?: string) => {
      const updateData = { ...data } as Record<string, unknown>;
      if (dto.name != null) updateData.slug = slugAttempt ?? baseSlug;
      return this.prisma.product.update({
        where: { id },
        data: updateData as object,
        include: {
          brand: { select: { id: true, slug: true, name: true } },
        },
      });
    };

    if (dto.name == null) {
      return attemptUpdate();
    }

    let attempts = 0;
    const maxAttempts = 10;
    while (attempts < maxAttempts) {
      try {
        const slugAttempt = attempts === 0 ? baseSlug : `${baseSlug}-${attempts}`;
        return await attemptUpdate(slugAttempt);
      } catch (err: unknown) {
        const isUniqueViolation =
          err &&
          typeof err === 'object' &&
          'code' in err &&
          (err as { code: string }).code === 'P2002';
        if (isUniqueViolation) {
          attempts++;
          continue;
        }
        throw err;
      }
    }

    throw new ConflictException(
      'Could not generate unique slug. Try a different product name.',
    );
  }

  async delete(id: string, ownerId: string) {
    const brandId = await this.getBrandIdByOwnerId(ownerId);

    const existing = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Product not found');
    }

    if (existing.brandId !== brandId) {
      throw new ForbiddenException('You do not own this product');
    }

    await this.prisma.product.update({
      where: { id },
      data: { isActive: false },
    });

    return { success: true };
  }

  async getFeatured() {
    return this.prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      take: 12,
      include: {
        brand: { select: { id: true, slug: true, name: true } },
      },
    });
  }
}
