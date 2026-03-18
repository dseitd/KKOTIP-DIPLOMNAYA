import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSupportRequestDto } from './dto/support.dto';

@Injectable()
export class SupportService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSupportRequestDto, userId?: string) {
    // Require at least one contact channel when anonymous
    if (!userId && !dto.email) {
      throw new BadRequestException('Email is required');
    }

    return this.prisma.supportRequest.create({
      data: {
        userId: userId ?? null,
        name: dto.name?.trim() || null,
        email: dto.email?.trim() || null,
        subject: dto.subject?.trim() || null,
        message: dto.message.trim(),
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
      },
    });
  }

  async list(params: { status?: 'NEW' | 'READ' | 'CLOSED'; page: number; limit: number }) {
    const page = Math.max(1, params.page);
    const limit = Math.min(100, Math.max(1, params.limit));
    const where = params.status ? { status: params.status } : {};

    const [items, total] = await Promise.all([
      this.prisma.supportRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          status: true,
          name: true,
          email: true,
          subject: true,
          message: true,
          createdAt: true,
          user: { select: { id: true, email: true, name: true } },
        },
      }),
      this.prisma.supportRequest.count({ where }),
    ]);

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async updateStatus(id: string, status: 'NEW' | 'READ' | 'CLOSED') {
    return this.prisma.supportRequest.update({
      where: { id },
      data: { status },
      select: { id: true, status: true, updatedAt: true },
    });
  }
}

