import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AdminService } from '../src/modules/admin/admin.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { ForbiddenException } from '@nestjs/common';

vi.mock('../src/prisma/prisma.service');

function createMockPrisma() {
  return {
    user: {
      findUniqueOrThrow: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    brand: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    product: {
      updateMany: vi.fn(),
    },
  } as unknown as PrismaService;
}

describe('AdminService', () => {
  let prisma: PrismaService;
  let service: AdminService;

  beforeEach(() => {
    prisma = createMockPrisma();
    service = new AdminService(prisma);
    vi.clearAllMocks();
  });

  describe('toggleUserActive', () => {
    it('should forbid toggling main admin', async () => {
      (prisma.user.findUniqueOrThrow as any).mockResolvedValue({
        id: 'admin-id',
        role: 'ADMIN',
        isActive: true,
      });

      await expect(service.toggleUserActive('admin-id')).rejects.toThrow(
        ForbiddenException,
      );
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should toggle active flag for non-admin user', async () => {
      (prisma.user.findUniqueOrThrow as any).mockResolvedValue({
        id: 'u1',
        role: 'CUSTOMER',
        isActive: true,
      });
      (prisma.user.update as any).mockResolvedValue({
        id: 'u1',
        role: 'CUSTOMER',
        isActive: false,
      });

      const result = await service.toggleUserActive('u1');

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'u1' },
        data: { isActive: false },
      });
      expect(result).toMatchObject({ isActive: false });
    });
  });

  describe('setUserRole', () => {
    it('should forbid changing main admin role to non-admin', async () => {
      (prisma.user.findUniqueOrThrow as any).mockResolvedValue({
        id: 'admin-id',
        role: 'ADMIN',
      });

      await expect(
        service.setUserRole('admin-id', 'CUSTOMER'),
      ).rejects.toThrow(ForbiddenException);
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should forbid creating second admin', async () => {
      (prisma.user.findUniqueOrThrow as any).mockResolvedValue({
        id: 'u1',
        role: 'CUSTOMER',
      });
      (prisma.user.findFirst as any).mockResolvedValue({
        id: 'admin-id',
        role: 'ADMIN',
      });

      await expect(service.setUserRole('u1', 'ADMIN')).rejects.toThrow(
        ForbiddenException,
      );
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should create and verify brand for new BRAND_OWNER when brand does not exist', async () => {
      (prisma.user.findUniqueOrThrow as any).mockResolvedValue({
        id: 'u1',
        role: 'CUSTOMER',
        name: 'Test Brand',
        email: 'test@merchwork.ru',
      });
      (prisma.user.findFirst as any).mockResolvedValue(null);
      (prisma.user.update as any).mockResolvedValue({
        id: 'u1',
        email: 'test@merchwork.ru',
        name: 'Test Brand',
        role: 'BRAND_OWNER',
      });
      (prisma.brand.findFirst as any).mockResolvedValue(null);
      (prisma.brand.findUnique as any).mockResolvedValue(null);
      (prisma.brand.create as any).mockResolvedValue({
        id: 'b1',
        ownerId: 'u1',
        isVerified: true,
      });

      const result = await service.setUserRole('u1', 'BRAND_OWNER');

      expect(prisma.user.update).toHaveBeenCalled();
      expect(prisma.brand.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          ownerId: 'u1',
          name: 'Test Brand',
          isVerified: true,
        }),
      });
      expect(result).toMatchObject({
        id: 'u1',
        role: 'BRAND_OWNER',
      });
    });

    it('should verify and activate existing brand (and products) when upgrading to BRAND_OWNER', async () => {
      (prisma.user.findUniqueOrThrow as any).mockResolvedValue({
        id: 'u1',
        role: 'CUSTOMER',
        name: 'Existing Brand',
        email: 'brand@merchwork.ru',
      });
      (prisma.user.findFirst as any).mockResolvedValue(null);
      (prisma.user.update as any).mockResolvedValue({
        id: 'u1',
        email: 'brand@merchwork.ru',
        name: 'Existing Brand',
        role: 'BRAND_OWNER',
      });
      (prisma.brand.findFirst as any).mockResolvedValue({
        id: 'b1',
        ownerId: 'u1',
        isVerified: false,
      });
      (prisma.product.updateMany as any).mockResolvedValue({ count: 3 });

      const result = await service.setUserRole('u1', 'BRAND_OWNER');

      expect(prisma.brand.update).toHaveBeenCalledWith({
        where: { id: 'b1' },
        data: { isVerified: true, isActive: true },
      });
      expect(prisma.product.updateMany).toHaveBeenCalledWith({
        where: { brandId: 'b1' },
        data: { isActive: true },
      });
      expect(result).toMatchObject({
        id: 'u1',
        role: 'BRAND_OWNER',
      });
    });

    it('should deactivate brand and products when downgrading BRAND_OWNER to CUSTOMER', async () => {
      (prisma.user.findUniqueOrThrow as any).mockResolvedValue({
        id: 'u1',
        role: 'BRAND_OWNER',
        name: 'Brand Owner',
        email: 'owner@merchwork.ru',
      });
      (prisma.user.findFirst as any).mockResolvedValue(null);
      (prisma.user.update as any).mockResolvedValue({
        id: 'u1',
        email: 'owner@merchwork.ru',
        name: 'Brand Owner',
        role: 'CUSTOMER',
      });
      (prisma.brand.findFirst as any).mockResolvedValue({
        id: 'b1',
        ownerId: 'u1',
        isVerified: true,
        isActive: true,
      });
      (prisma.product.updateMany as any).mockResolvedValue({ count: 5 });

      const result = await service.setUserRole('u1', 'CUSTOMER');

      expect(prisma.brand.update).toHaveBeenCalledWith({
        where: { id: 'b1' },
        data: { isActive: false },
      });
      expect(prisma.product.updateMany).toHaveBeenCalledWith({
        where: { brandId: 'b1' },
        data: { isActive: false },
      });
      expect(result).toMatchObject({
        id: 'u1',
        role: 'CUSTOMER',
      });
    });
  });
});

