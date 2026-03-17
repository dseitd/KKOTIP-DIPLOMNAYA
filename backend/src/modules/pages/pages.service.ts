import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdatePageSectionsDto, CreateSitePageDto, RawPageSection } from './dto/pages.dto';

@Injectable()
export class PagesService {
  constructor(private readonly prisma: PrismaService) {}

  async getBrandPage(brandSlug: string) {
    const brand = await this.prisma.brand.findUnique({
      where: { slug: brandSlug },
      include: { page: true },
    });
    if (!brand) throw new NotFoundException('Brand not found');
    return brand.page ?? { sections: [], theme: null, isPublished: false };
  }

  async updateBrandPage(brandId: string, ownerId: string, dto: UpdatePageSectionsDto) {
    const brand = await this.prisma.brand.findUnique({ where: { id: brandId } });
    if (!brand) throw new NotFoundException('Brand not found');
    if (brand.ownerId !== ownerId) throw new ForbiddenException('Not your brand');

    const sections = this.validateAndSanitizeSections(dto.sections);
    const themeJson = dto.theme
      ? (JSON.parse(JSON.stringify(dto.theme)) as Prisma.InputJsonValue)
      : Prisma.JsonNull;

    return this.prisma.brandPage.upsert({
      where: { brandId },
      create: {
        brandId,
        sections: sections as unknown as Prisma.InputJsonValue,
        theme: themeJson,
        isPublished: dto.isPublished ?? false,
      },
      update: {
        sections: sections as unknown as Prisma.InputJsonValue,
        theme: themeJson,
        isPublished: dto.isPublished,
      },
    });
  }

  async getSitePage(slug: string) {
    const page = await this.prisma.sitePage.findUnique({ where: { slug } });
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  async createSitePage(dto: CreateSitePageDto) {
    const sections = this.validateAndSanitizeSections(dto.sections ?? []);
    const themeJson = dto.theme
      ? (JSON.parse(JSON.stringify(dto.theme)) as Prisma.InputJsonValue)
      : undefined;

    return this.prisma.sitePage.create({
      data: {
        slug: dto.slug,
        title: dto.title,
        sections: sections as unknown as Prisma.InputJsonValue,
        theme: themeJson,
      },
    });
  }

  async updateSitePage(slug: string, dto: UpdatePageSectionsDto) {
    const sections = this.validateAndSanitizeSections(dto.sections);
    const themeJson = dto.theme
      ? (JSON.parse(JSON.stringify(dto.theme)) as Prisma.InputJsonValue)
      : undefined;

    return this.prisma.sitePage.update({
      where: { slug },
      data: {
        sections: sections as unknown as Prisma.InputJsonValue,
        theme: themeJson,
        isPublished: dto.isPublished,
      },
    });
  }

  private static readonly DEFAULT_HOME_SECTIONS = [
    { id: 'hero-1', type: 'hero', props: { title: 'MERCHWORK', subtitle: 'Весь мерч в одном месте', description: 'Находи уникальный мерч от независимых брендов и музыкальных исполнителей', ctaText: 'Каталог', ctaLink: '/catalog' } },
    { id: 'marquee-1', type: 'marquee', props: {} },
    { id: 'featured-1', type: 'featuredProducts', props: { title: 'Горячие новинки', limit: 6 } },
    { id: 'stats-1', type: 'stats', props: {} },
    { id: 'brands-1', type: 'brandsShowcase', props: { title: 'Бренды на MERCHWORK' } },
  ];

  async getHomePage() {
    let page = await this.prisma.sitePage.findUnique({ where: { slug: 'home' } });
    if (!page) {
      page = await this.prisma.sitePage.create({
        data: {
          slug: 'home',
          title: 'MERCHWORK — Маркетплейс мерча',
          sections: PagesService.DEFAULT_HOME_SECTIONS as unknown as Prisma.InputJsonValue,
        },
      });
    }
    const sections = page.sections as unknown[] | null;
    if (!sections || !Array.isArray(sections) || sections.length === 0) {
      return { ...page, sections: PagesService.DEFAULT_HOME_SECTIONS };
    }
    return page;
  }

  private validateAndSanitizeSections(raw: RawPageSection[]): RawPageSection[] {
    if (!Array.isArray(raw)) {
      throw new BadRequestException('sections must be an array');
    }

    return raw.map((section, i) => {
      if (!section || typeof section !== 'object') {
        throw new BadRequestException(`Section at index ${i} is invalid`);
      }
      if (!section.id || typeof section.id !== 'string') {
        throw new BadRequestException(`Section at index ${i} must have a string "id"`);
      }
      if (!section.type || typeof section.type !== 'string') {
        throw new BadRequestException(`Section at index ${i} must have a string "type"`);
      }

      return {
        id: section.id,
        type: section.type,
        props: (section.props && typeof section.props === 'object') ? section.props : {},
        ...(section.children ? { children: this.validateAndSanitizeSections(section.children) } : {}),
      };
    });
  }
}
