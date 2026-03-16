import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { ProductsService } from '../src/modules/products/products.service';
import { PrismaService } from '../src/prisma/prisma.service';

const mockPrisma = {
  product: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    count: vi.fn(),
  },
  brand: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
  },
};

describe('ProductsService', () => {
  let service: ProductsService;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  describe('findAll', () => {
    it('should return paginated products', async () => {
      const products = [
        { id: '1', name: 'Test', slug: 'test', price: 1000, brand: { name: 'Brand' } },
      ];
      mockPrisma.product.findMany.mockResolvedValue(products);
      mockPrisma.product.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result.items).toEqual(products);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
    });

    it('should apply search filter', async () => {
      mockPrisma.product.findMany.mockResolvedValue([]);
      mockPrisma.product.count.mockResolvedValue(0);

      await service.findAll({ search: 'hoodie', page: 1, limit: 20 });

      const call = mockPrisma.product.findMany.mock.calls[0]![0];
      expect(call.where.name).toBeDefined();
    });

    it('should apply category filter', async () => {
      mockPrisma.product.findMany.mockResolvedValue([]);
      mockPrisma.product.count.mockResolvedValue(0);

      await service.findAll({ category: 'hoodies', page: 1, limit: 20 });

      const call = mockPrisma.product.findMany.mock.calls[0]![0];
      expect(call.where.category).toBe('hoodies');
    });
  });

  describe('findBySlug', () => {
    it('should return product by brand and product slug', async () => {
      const product = { id: '1', name: 'Test', slug: 'test', brand: { slug: 'brand' } };
      mockPrisma.product.findFirst.mockResolvedValue(product);

      const result = await service.findBySlug('brand', 'test');
      expect(result).toEqual(expect.objectContaining(product));
    });

    it('should throw NotFoundException when product not found', async () => {
      mockPrisma.product.findFirst.mockResolvedValue(null);

      await expect(service.findBySlug('x', 'y')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getFeatured', () => {
    it('should return up to 12 featured products', async () => {
      mockPrisma.product.findMany.mockResolvedValue([]);

      await service.getFeatured();

      const call = mockPrisma.product.findMany.mock.calls[0]![0];
      expect(call.where.isFeatured).toBe(true);
      expect(call.take).toBeLessThanOrEqual(12);
    });
  });
});
