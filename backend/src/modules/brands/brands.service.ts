import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BrandQueryDto, CreateBrandDto, UpdateBrandDto } from './dto/brands.dto';

@Injectable()
export class BrandsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query?: BrandQueryDto) {
    const limit = query?.limit ?? 50;
    const search = query?.search?.trim();
    return this.prisma.brand.findMany({
      where: {
        isActive: true,
        ...(search
          ? {
              name: {
                contains: search,
                mode: 'insensitive',
              },
            }
          : {}),
      },
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: 'asc' },
      take: limit,
    });
  }

  async findBySlug(slug: string) {
    const brand = await this.prisma.brand.findFirst({
      where: { slug, isActive: true },
      include: {
        products: {
          where: { isActive: true },
        },
      },
    });

    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    return brand;
  }

  async create(ownerId: string, dto: CreateBrandDto) {
    const existingSlug = await this.prisma.brand.findUnique({
      where: { slug: dto.slug },
    });

    if (existingSlug) {
      throw new ConflictException('Brand with this slug already exists');
    }

    const existingOwner = await this.prisma.brand.findUnique({
      where: { ownerId },
    });

    if (existingOwner) {
      throw new ConflictException('User already owns a brand');
    }

    const [brand] = await this.prisma.$transaction([
      this.prisma.brand.create({
        data: {
          name: dto.name,
          slug: dto.slug,
          description: dto.description,
          logo: dto.logo,
          coverImage: dto.coverImage,
          socialLinks: dto.socialLinks ?? undefined,
          ownerId,
        },
        include: {
          _count: {
            select: { products: true },
          },
        },
      }),
      this.prisma.user.update({
        where: { id: ownerId },
        data: { role: 'BRAND_OWNER' },
      }),
    ]);

    return brand;
  }

  async update(id: string, ownerId: string, dto: UpdateBrandDto) {
    const existing = await this.prisma.brand.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Brand not found');
    }

    if (existing.ownerId !== ownerId) {
      throw new ForbiddenException('You do not own this brand');
    }

    if (dto.slug != null && dto.slug !== existing.slug) {
      const slugTaken = await this.prisma.brand.findUnique({
        where: { slug: dto.slug },
      });
      if (slugTaken) {
        throw new ConflictException('Brand with this slug already exists');
      }
    }

    const data: Record<string, unknown> = {};
    if (dto.name != null) data.name = dto.name;
    if (dto.slug != null) data.slug = dto.slug;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.logo !== undefined) data.logo = dto.logo;
    if (dto.coverImage !== undefined) data.coverImage = dto.coverImage;
    if (dto.socialLinks !== undefined) data.socialLinks = dto.socialLinks;

    return this.prisma.brand.update({
      where: { id },
      data: data as object,
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
  }

  async findByOwnerId(ownerId: string) {
    const brand = await this.prisma.brand.findUnique({
      where: { ownerId },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    return brand;
  }
}
